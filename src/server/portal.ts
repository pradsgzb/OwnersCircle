import { z } from "zod";
import {
  type Dashboard,
  dateInIndia,
  type Flat,
  flatKey,
  furnishings,
  type Invite,
  type Lead,
  layouts,
  type Member,
  statuses,
} from "../domain/model.ts";
import type { DB, SQL } from "./db.ts";
import { digest, hashPassword, session, token, verify } from "./identity.ts";

export class PortalError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}
const email = z.string().trim().toLowerCase().pipe(z.email().max(254));
const password = z.string().min(12).max(128);
const name = z.string().trim().min(1).max(80);
const secret = z.string().regex(/^[\w-]{43}$/);
const money = z.number().int().min(1).max(100000000);
const id = z.uuid();
const layout = z.enum(layouts);
const actions = z.discriminatedUnion("action", [
  z.object({ action: z.literal("login"), email, password }),
  z.object({ action: z.literal("preview"), token: secret }),
  z.object({ action: z.literal("claim"), token: secret, name, email, password }),
  z.object({ action: z.literal("invite"), label: z.string().trim().min(1).max(48), email }),
  z.object({ action: z.literal("revoke"), id }),
  z.object({
    action: z.literal("update"),
    id,
    layout,
    furnishing: z.enum(furnishings),
    status: z.enum(Object.keys(statuses) as (keyof typeof statuses)[]),
    available_on: z.iso.date().nullable(),
    rent_inr: money.nullable(),
    share_rent: z.boolean(),
    inventory: z.string().trim().max(1500),
  }),
  z.object({
    action: z.literal("lead"),
    layout: layout.exclude(["Unspecified"]),
    budget_inr: money,
    move_on: z.iso.date(),
    flat_id: id.nullable(),
  }),
  z.object({ action: z.literal("close"), id }),
]);
function admin(me: Member) {
  if (me.role !== "admin") throw new PortalError("Administrator access required.", 403);
}
type Account = { id: string; community_id: string; password_hash: string };
type ValidInvite = {
  id: string;
  community_id: string;
  flat_id: string;
  label: string;
  community: string;
  recipient: string;
};
const invalid = () =>
  new PortalError("This invitation is invalid, expired, revoked or already used.", 410);
const denied = () => new PortalError("You do not have access to this record.", 403);

async function invitation(sql: SQL, raw: string, lock = false) {
  const [v] = await sql.rows<ValidInvite>(
    `SELECT i.id,i.community_id,i.flat_id,f.label,c.name AS community,i.recipient
 FROM invitations i JOIN flats f ON i.flat_id=f.id JOIN communities c ON i.community_id=c.id
 WHERE i.digest=$1 AND i.claimed_at IS NULL AND i.revoked_at IS NULL AND i.expires_at>clock_timestamp()
 ${lock ? "FOR UPDATE OF f,i" : ""}`,
    [digest(raw)],
  );
  if (!v) throw invalid();
  return v;
}

export type Result = { session?: string; token?: string; label?: string; community?: string };
export async function act(db: DB, me: Member | null, input: unknown): Promise<Result> {
  const a = actions.parse(input);
  if (a.action === "login") {
    const [user] = await db.rows<Account>("SELECT id,password_hash FROM members WHERE email=$1", [
      a.email,
    ]);
    if (!(await verify(a.password, user?.password_hash)))
      throw new PortalError("Check your email and password.", 401);
    return { session: await session(db, user.id) };
  }
  if (a.action === "preview") {
    const { label, community } = await invitation(db, a.token);
    return { label, community };
  }
  if (a.action === "claim") {
    const info = await invitation(db, a.token);
    if (info.recipient !== a.email)
      throw new PortalError("Enter the email address used for your invitation.");
    const [account] = await db.rows<Account>(
      "SELECT id,password_hash,community_id FROM members WHERE email=$1",
      [a.email],
    );
    if (
      account &&
      (info.community_id !== account.community_id || !(await verify(a.password, account.password_hash)))
    )
      throw new PortalError("Use the existing account credentials or contact the administrator.", 403);
    const hash = account ? null : await hashPassword(a.password);
    return db.transaction(async (tx) => {
      const v = await invitation(tx, a.token, true);
      if ((await tx.rows("SELECT 1 FROM ownerships WHERE flat_id=$1", [v.flat_id])).length)
        throw invalid();
      const user =
        account ??
        (
          await tx.rows<{ id: string }>(
            `INSERT INTO members(community_id,name,email,password_hash,role)
       VALUES ($1,$2,$3,$4,'owner') ON CONFLICT(email) DO NOTHING RETURNING id`,
            [v.community_id, a.name, a.email, hash],
          )
        )[0];
      if (!user)
        throw new PortalError("Account already registered. Retry with your existing password.", 409);
      await tx.rows("INSERT INTO ownerships(community_id,flat_id,member_id) VALUES ($1,$2,$3)", [
        v.community_id,
        v.flat_id,
        user.id,
      ]);
      await tx.rows("UPDATE invitations SET claimed_at=now() WHERE id=$1", [v.id]);
      return { session: await session(tx, user.id) };
    });
  }
  if (!me) throw new PortalError("Sign in to continue.", 401);
  const cid = me.community_id;
  switch (a.action) {
    case "invite": {
      admin(me);
      const key = flatKey(a.label);
      if (!key) throw new PortalError("Enter a valid flat number.");
      const raw = token();
      return db.transaction(async (tx) => {
        await tx.rows(
          "INSERT INTO flats(community_id,label,label_key) VALUES($1,$2,$3) ON CONFLICT DO NOTHING",
          [cid, a.label, key],
        );
        const [f] = await tx.rows<{ id: string; label: string }>(
          "SELECT id,label FROM flats WHERE community_id=$1 AND label_key=$2 FOR UPDATE",
          [cid, key],
        );
        if (f.label !== a.label)
          throw new PortalError(`Similar flat already exists. Check ${f.label} before inviting.`, 409);
        if ((await tx.rows("SELECT 1 FROM ownerships WHERE flat_id=$1", [f.id])).length)
          throw new PortalError("This flat is already registered.", 409);
        await tx.rows(
          "UPDATE invitations SET revoked_at=now() WHERE flat_id=$1 AND revoked_at IS NULL AND claimed_at IS NULL",
          [f.id],
        );
        await tx.rows(
          `INSERT INTO invitations(community_id,flat_id,created_by,recipient,digest,expires_at)
      VALUES($1,$2,$3,$4,$5,now()+interval '7 days')`,
          [cid, f.id, me.id, a.email, digest(raw)],
        );
        return { token: raw };
      });
    }
    case "revoke":
      admin(me);
      if (
        !(
          await db.rows(
            "UPDATE invitations SET revoked_at=now() WHERE community_id=$1 AND id=$2 AND claimed_at IS NULL AND revoked_at IS NULL RETURNING id",
            [cid, a.id],
          )
        ).length
      )
        throw invalid();
      break;
    case "update": {
      const dated = a.status === "future" || a.status === "notice";
      if (dated && (!a.available_on || a.available_on <= dateInIndia()))
        throw new PortalError("Choose a future date or confirm the current status.");
      const when = dated ? a.available_on : null;
      await db.transaction(async (tx) => {
        const [before] = await tx.rows<{ status: string; day: string | null }>(
          `SELECT f.status,f.available_on::text AS day FROM flats f JOIN ownerships o ON o.flat_id=f.id
       WHERE f.community_id=$1 AND f.id=$2 AND o.member_id=$3 FOR UPDATE OF f,o`,
          [cid, a.id, me.id],
        );
        if (!before) throw denied();
        await tx.rows(
          `UPDATE flats SET layout=$1,furnishing=$2,status=$3,available_on=$4,rent_inr=$5,
        share_rent=$6,inventory=$7,updated_at=now() WHERE id=$8 AND community_id=$9`,
          [a.layout, a.furnishing, a.status, when, a.rent_inr, a.share_rent, a.inventory, a.id, cid],
        );
        if (before.status !== a.status || before.day !== when)
          await tx.rows(
            "INSERT INTO availability_history(community_id,flat_id,changed_by,status,available_on) VALUES($1,$2,$3,$4,$5)",
            [cid, a.id, me.id, a.status, when],
          );
      });
      break;
    }
    case "lead": {
      if (a.move_on < dateInIndia()) throw new PortalError("Choose today or a later date.");
      let recipient = null;
      if (a.flat_id) {
        const [row] = await db.rows<{ member_id: string }>(
          "SELECT member_id FROM ownerships WHERE community_id=$1 AND flat_id=$2 ORDER BY created_at,member_id LIMIT 1",
          [cid, a.flat_id],
        );
        if (!row || row.member_id === me.id) throw denied();
        recipient = row.member_id;
      }
      await db.rows(
        "INSERT INTO leads(community_id,author_id,recipient_id,layout,budget_inr,move_on) VALUES($1,$2,$3,$4,$5,$6)",
        [cid, me.id, recipient, a.layout, a.budget_inr, a.move_on],
      );
      break;
    }
    case "close":
      if (
        !(
          await db.rows(
            "UPDATE leads SET closed_at=now() WHERE id=$1 AND community_id=$2 AND author_id=$3 AND closed_at IS NULL RETURNING id",
            [a.id, cid, me.id],
          )
        ).length
      )
        throw denied();
      break;
  }
  return {};
}

export async function dashboard(sql: SQL, me: Member): Promise<Dashboard> {
  const scope = [me.community_id, me.id];
  const flats = await sql.rows<Flat>(
    `SELECT f.id,f.label,f.layout,f.furnishing,f.status,f.available_on::text,
    own.member_id IS NOT NULL as mine,
    CASE WHEN f.share_rent OR own.member_id IS NOT NULL THEN f.rent_inr END AS rent_inr,
    CASE WHEN own.member_id IS NOT NULL THEN f.inventory END AS inventory,
    CASE WHEN own.member_id IS NOT NULL THEN f.share_rent END AS share_rent
   FROM flats f LEFT JOIN ownerships own ON own.flat_id=f.id AND own.member_id=$2
   WHERE f.community_id=$1 AND EXISTS(SELECT 1 FROM ownerships WHERE flat_id=f.id)
   ORDER BY mine DESC, f.label`,
    scope,
  );
  const leads = await sql.rows<Lead>(
    `SELECT l.id, a.name AS author, l.author_id=$2 AS mine, r.name AS recipient,l.layout,l.budget_inr,l.move_on::text
   FROM leads l JOIN members a ON a.id=l.author_id LEFT JOIN members r ON l.recipient_id=r.id
   WHERE l.community_id=$1 AND l.closed_at IS NULL AND (l.recipient_id IS NULL OR l.author_id=$2 OR l.recipient_id=$2)
   ORDER BY l.created_at DESC`,
    scope,
  );
  const invitations =
    me.role === "admin"
      ? await sql.rows<Invite>(
          `SELECT i.id,f.label,(i.expires_at AT TIME ZONE 'Asia/Kolkata')::date::text AS expiry,
    CASE WHEN i.claimed_at IS NOT NULL THEN 'Claimed' WHEN i.revoked_at IS NOT NULL THEN 'Revoked' WHEN i.expires_at<=now() THEN 'Expired' ELSE 'Pending' END AS state
    FROM invitations i JOIN flats f ON f.id=i.flat_id WHERE i.community_id=$1 ORDER BY i.created_at DESC`,
          [me.community_id],
        )
      : [];
  return { me, flats, leads, invitations, today: dateInIndia() };
}
