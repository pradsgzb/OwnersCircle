import { z } from "zod";
import { database } from "../src/server/db.ts";
import { hashPassword } from "../src/server/identity.ts";

if (!process.env.DATABASE_URL)
  throw new Error("Use db:seed for the local demo. Set DATABASE_URL to bootstrap PostgreSQL.");
const email = z.email().parse(process.env.ADMIN_EMAIL?.trim().toLowerCase());
const hash = await hashPassword(z.string().min(16).max(128).parse(process.env.ADMIN_PASSWORD));
const community = z.string().trim().min(1).max(100).parse(process.env.COMMUNITY_NAME);
const db = await database();
try {
  await db.transaction(async (sql) => {
    await sql.exec("LOCK TABLE communities IN EXCLUSIVE MODE");
    if ((await sql.rows("SELECT 1 FROM communities LIMIT 1")).length)
      throw new Error("Already initialized. No changes made.");
    const [row] = await sql.rows<{ id: string }>(
      "INSERT INTO communities(name) VALUES($1) RETURNING id",
      [community],
    );
    await sql.rows(
      "INSERT INTO members(community_id,name,email,password_hash,role) VALUES($1,'Community Admin',$2,$3,'admin')",
      [row.id, email, hash],
    );
  });
  console.log("Administrator created. Remove bootstrap credentials from your environment.");
} finally {
  await db.close();
}
