import { dateInIndia, flatKey } from "../src/domain/model.ts";
import { database, demo } from "../src/server/db.ts";
import { hashPassword } from "../src/server/identity.ts";
import { migrate } from "./migrate.ts";

if (!demo()) throw new Error("Demo data is allowed only in the embedded development database.");
const db = await database();
try {
  await migrate(db);
  await db.transaction(async (sql) => {
    if ((await sql.rows("SELECT 1 FROM communities LIMIT 1")).length) return;
    const [community] = await sql.rows<{ id: string }>(
      "INSERT INTO communities(name) VALUES('Maple Heights') RETURNING id",
    );
    const users: string[] = [];
    const people = [
      "Anika Shah",
      "Rohan Mehta",
      "Mira Rao",
      "Kabir Das",
      "Diya Nair",
      "Neel Jain",
      "Isha Sen",
      "Dev Patel",
      "Tara Roy",
    ];
    for (const [index, name] of people.entries()) {
      const email =
        (index === 0 ? "admin" : index === 1 ? "owner" : name.split(" ")[0].toLowerCase()) +
        "@demo.invalid";
      const [user] = await sql.rows<{ id: string }>(
        "INSERT INTO members(community_id,name,email,role,password_hash) VALUES($1,$2,$3,$4,$5) RETURNING id",
        [
          community.id,
          name,
          email,
          index === 0 ? "admin" : "owner",
          await hashPassword("Local-demo-2026"),
        ],
      );
      users.push(user.id);
    }
    const sample = [
      ["B-2102", 1, "3 BHK", "Semi-furnished", "ready", 0, 35000],
      ["V7-2003", 1, "2 BHK", "Fully furnished", "occupied", 0, 28000],
      ["A-101", 2, "2 BHK", "Fully furnished", "future", 6, 32000],
      ["A-803", 3, "3 BHK", "Unfurnished", "ready", 0, 30000],
      ["B-1104", 4, "2 BHK", "Semi-furnished", "notice", 26, 27000],
      ["B-1501", 5, "3 BHK", "Fully furnished", "self", 0, null],
      ["C-703", 6, "2 BHK", "Unfurnished", "ready", 0, 24000],
      ["C-1801", 7, "3 BHK", "Semi-furnished", "future", 14, 34000],
      ["D-402", 8, "1 BHK", "Fully furnished", "reserved", 0, 22000],
      ["D-903", 2, "2 BHK", "Semi-furnished", "occupied", 0, 27000],
      ["PH-01", 4, "Penthouse", "Fully furnished", "maintenance", 0, null],
      ["2012", 6, "2 BHK", "Unfurnished", "occupied", 0, null],
    ] as const;
    for (const [label, owner, layout, furn, status, offset, rent] of sample) {
      const [flat] = await sql.rows<{ id: string }>(
        `INSERT INTO flats(community_id,label,label_key,layout,furnishing,status,available_on,rent_inr,share_rent,inventory)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
        [
          community.id,
          label,
          flatKey(label),
          layout,
          furn,
          status,
          offset ? dateInIndia(offset) : null,
          rent,
          ["ready", "future", "notice"].includes(status),
          owner === 1 ? "2 air conditioners, 3 wardrobes" : "",
        ],
      );
      await sql.rows("INSERT INTO ownerships(community_id,flat_id,member_id) VALUES($1,$2,$3)", [
        community.id,
        flat.id,
        users[owner],
      ]);
    }
    for (const [index, layout] of ["3 BHK", "2 BHK", "1 BHK"].entries()) {
      await sql.rows(
        "INSERT INTO leads(community_id,author_id,layout,budget_inr,move_on) VALUES($1,$2,$3,$4,$5)",
        [community.id, users[index + 2], layout, 36000 - index * 6000, dateInIndia(21 + index * 7)],
      );
    }
  });
  console.log("Local demo ready. Select Owner or Admin at sign-in.");
} finally {
  await db.close();
}
