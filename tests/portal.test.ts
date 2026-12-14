import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { migrate } from "../scripts/migrate.ts";
import { dateInIndia, flatKey, type Member, matches, statusText } from "../src/domain/model.ts";
import { connect, type DB } from "../src/server/db.ts";
import { current, digest } from "../src/server/identity.ts";
import { act, dashboard } from "../src/server/portal.ts";

let db: DB;
let root: DB | undefined;
const schema = `oc_test_${randomUUID().replaceAll("-", "")}`;
const password = "test-only-passphrase";
async function createAdmin(): Promise<Member> {
  const [c] = await db.rows<{ id: string }>("INSERT INTO communities(name) VALUES('Demo') RETURNING id");
  const [a] = await db.rows<Member>(
    `INSERT INTO members (community_id,name,email,role,password_hash) VALUES ($1,'Test Admin',$2,'admin','unused') RETURNING id,community_id,name,role`,
    [c.id, `${randomUUID()}@example.test`],
  );
  return { ...a, community: "Demo" };
}
async function issue(admin: Member, label: string, email = `${randomUUID()}@example.test`) {
  const { token } = await act(db, admin, { action: "invite", label, email });
  assert.ok(token);
  return { action: "claim", token, name: "Owner", email, password };
}
async function register(admin: Member, label: string) {
  const form = await issue(admin, label);
  const { session } = await act(db, null, form);
  const user = await current(db, session);
  assert.ok(user);
  const [flat] = (await dashboard(db, user)).flats.filter((f) => f.mine);
  return { user, flat, form };
}
before(async () => {
  const server = process.env.TEST_DATABASE_URL;
  if (server) {
    root = await connect(server);
    await root.exec(`CREATE SCHEMA ${schema}`);
    const url = new URL(server);
    url.searchParams.set("options", `-c search_path=${schema}`);
    db = await connect(url.href);
  } else db = await connect();
  await migrate(db);
  await migrate(db);
});
after(async () => {
  await db?.close();
  if (root) {
    try {
      await root.exec(`DROP SCHEMA ${schema} CASCADE`);
    } finally {
      await root.close();
    }
  }
});
test("flat keys detect case, spaces and hyphens without deleting leading zeros", () => {
  assert.equal(flatKey("v7-2003"), flatKey("V7 2003"));
  assert.notEqual(flatKey("B-01"), flatKey("B-1"));
  assert.equal(dateInIndia(0, new Date("2026-12-30T19:00:00Z")), "2026-12-31");
});
test("only administrators can issue links, registered flats cannot be overwritten", async () => {
  const admin = await createAdmin();
  const { user } = await register(admin, "B-2102");
  await assert.rejects(issue(user, "B-12"), /Administrator/);
  await assert.rejects(issue(admin, "B2102"), /Similar/);
  await assert.rejects(issue(admin, "B-2102"), /already registered/);
  assert.deepEqual((await dashboard(db, user)).invitations, []);
});
test("preview is repeatable, a wrong address fails and only one concurrent claim succeeds", async () => {
  const admin = await createAdmin();
  const form = await issue(admin, "V72003");
  for (let i = 0; i < 2; i++)
    assert.equal((await act(db, null, { ...form, action: "preview" })).label, "V72003");
  await assert.rejects(act(db, null, { ...form, email: "other@example.test" }), /invitation/);
  const results = await Promise.allSettled([act(db, null, form), act(db, null, form)]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  await assert.rejects(act(db, null, form), /invalid/);
  const [row] = await db.rows<{ digest: string }>(
    "SELECT digest FROM invitations WHERE community_id=$1",
    [admin.community_id],
  );
  assert.equal(row.digest, digest(form.token));
  assert.equal((await dashboard(db, admin)).invitations[0].state, "Claimed");
});
test("replacement, revocation and expiry all invalidate the original tokens", async () => {
  const admin = await createAdmin();
  const a = await issue(admin, "PH-1");
  const b = await issue(admin, "PH-1");
  await assert.rejects(act(db, null, a), /invalid/);
  const pending = (await dashboard(db, admin)).invitations.find((v) => v.state === "Pending");
  assert.ok(pending);
  await act(db, admin, { action: "revoke", id: pending.id });
  await assert.rejects(act(db, null, b), /invalid/);
  const c = await issue(admin, "2012");
  await db.rows("UPDATE invitations SET expires_at=now()-interval '2 minutes' WHERE digest=$1", [
    digest(c.token),
  ]);
  await assert.rejects(act(db, null, c), /invalid/);
});
test("existing owners authenticate before linking a second flat, old sessions can expire", async () => {
  const admin = await createAdmin();
  const { user, form } = await register(admin, "Villa-25");
  const second = await issue(admin, "PH-01", form.email);
  await assert.rejects(act(db, null, { ...second, password: "incorrect-passphrase" }), /credentials/);
  await act(db, null, second);
  assert.equal((await dashboard(db, user)).flats.filter((f) => f.mine).length, 2);
  const login = await act(db, null, { ...form, action: "login" });
  assert.ok(login.session);
  assert.equal((await current(db, login.session))?.id, user.id);
  await db.rows("UPDATE sessions SET expires_at=now()-interval '1 minute' WHERE member_id=$1", [
    user.id,
  ]);
  assert.equal(await current(db, login.session), null);
});
test("only owners can edit, hidden rents and inventories stay private, dated status needs confirmation", async () => {
  const admin = await createAdmin();
  const { user, flat } = await register(admin, "A101");
  const other = await createAdmin();
  const update = {
    action: "update",
    id: flat.id,
    layout: "2 BHK",
    furnishing: "Fully furnished",
    status: "future",
    available_on: dateInIndia(7),
    rent_inr: 27000,
    share_rent: false,
    inventory: "private fridge",
  };
  await assert.rejects(act(db, admin, update), /access/);
  await assert.rejects(act(db, other, update), /access/);
  await assert.rejects(act(db, user, { ...update, available_on: dateInIndia(-1) }), /future date/);
  await act(db, user, update);
  const [f] = (await dashboard(db, user)).flats;
  assert.equal(f.inventory, update.inventory);
  assert.equal(statusText(f, dateInIndia(8)), "Confirm availability");
  const [publicFlat] = (await dashboard(db, admin)).flats;
  assert.equal(publicFlat.inventory, null);
  assert.equal(publicFlat.rent_inr, null);
  assert.equal((await dashboard(db, other)).flats.length, 0);
  await act(db, user, { ...update, status: "ready", share_rent: true });
  const [ready] = (await dashboard(db, admin)).flats;
  assert.equal(ready.available_on, null);
  assert.equal(ready.rent_inr, 27000);
  assert.equal((await db.rows("SELECT 1 FROM availability_history WHERE flat_id=$1", [f.id])).length, 2);
});
test("direct referrals are private, group referrals are community-scoped, only authors can close", async () => {
  const admin = await createAdmin();
  const other = await createAdmin();
  const a = await register(admin, "B1");
  const b = await register(admin, "B2");
  const lead = {
    action: "lead",
    layout: "2 BHK",
    budget_inr: 30000,
    move_on: dateInIndia(15),
    flat_id: b.flat.id,
  };
  await assert.rejects(act(db, other, lead), /access/);
  await act(db, a.user, lead);
  const [l] = (await dashboard(db, b.user)).leads;
  assert.ok(l);
  assert.equal((await dashboard(db, admin)).leads.length, 0);
  assert.equal((await dashboard(db, a.user)).leads.length, 1);
  const flat = { ...b.flat, status: "ready" as const, layout: "2 BHK" as const, rent_inr: 28000 };
  assert.ok(matches(flat, l, dateInIndia()));
  assert.ok(!matches({ ...flat, rent_inr: null }, l, dateInIndia()));
  assert.ok(!matches({ ...flat, status: "notice" }, l, dateInIndia()));
  assert.ok(!matches({ ...flat, rent_inr: 32000 }, l, dateInIndia()));
  await assert.rejects(act(db, b.user, { action: "close", id: l.id }), /access/);
  await act(db, a.user, { action: "close", id: l.id });
  assert.equal((await dashboard(db, b.user)).leads.length, 0);
  await act(db, a.user, { ...lead, flat_id: null });
  assert.equal((await dashboard(db, admin)).leads.length, 1);
  assert.equal((await dashboard(db, other)).leads.length, 0);
});
