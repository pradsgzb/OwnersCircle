import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { type DB, database } from "../src/server/db.ts";

export async function migrate(db: DB) {
  const dir = new URL("../db/migrations/", import.meta.url);
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  await db.transaction(async (sql) => {
    await sql.exec(
      "CREATE TABLE IF NOT EXISTS migrations(name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now()); LOCK TABLE migrations IN EXCLUSIVE MODE;",
    );
    for (const file of files) {
      if ((await sql.rows("SELECT 1 FROM migrations WHERE name=$1", [file])).length) continue;
      await sql.exec(await readFile(new URL(file, dir), "utf8"));
      await sql.rows("INSERT INTO migrations(name) VALUES ($1)", [file]);
    }
  });
}
if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const db = await database();
  try {
    await migrate(db);
    console.log("Database up to date.");
  } finally {
    await db.close();
  }
}
