import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import type { Member } from "../domain/model.ts";
import type { SQL } from "./db.ts";

export const token = () => randomBytes(32).toString("base64url");
export const digest = (s: string) => createHash("sha256").update(s).digest("hex");
export const lifetime = 7 * 24 * 60 * 60;
const derive = (password: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (err, key) =>
      err ? reject(err) : resolve(key),
    );
  });
export async function hashPassword(password: string) {
  const salt = token();
  return [salt, (await derive(password, salt)).toString("hex")].join(".");
}
export async function verify(password: string, hash?: string) {
  const [salt, stored] = (hash || "dummy.").split(".");
  const key = await derive(password, salt);
  return !!stored && timingSafeEqual(key, Buffer.from(stored, "hex"));
}
export async function session(sql: SQL, memberId: string) {
  const secret = token();
  await sql.rows(
    "INSERT INTO sessions(digest,member_id,expires_at) VALUES($1,$2,now()+interval '7 days')",
    [digest(secret), memberId],
  );
  return secret;
}
export async function current(sql: SQL, secret?: string) {
  if (!secret) return null;
  const [me] = await sql.rows<Member>(
    `SELECT m.id,m.community_id,m.name,m.role,c.name as community
    FROM sessions s JOIN members m ON m.id=s.member_id JOIN communities c ON c.id=m.community_id
    WHERE s.digest=$1 AND s.expires_at>now()`,
    [digest(secret)],
  );
  return me ?? null;
}
