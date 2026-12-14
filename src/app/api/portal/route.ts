import { type NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { database, demo } from "@/server/db";
import { current, digest, lifetime } from "@/server/identity";
import { act, dashboard, PortalError } from "@/server/portal";

export const runtime = "nodejs";
const cookie = "oc_session";
const reply = (value: unknown, status = 200) =>
  NextResponse.json(value, { status, headers: { "Cache-Control": "private, no-store" } });
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};
const getSecret = (req: NextRequest) => req.cookies.get(cookie)?.value;

function failure(e: unknown) {
  if (e instanceof PortalError) return reply({ error: e.message }, e.status);
  if (e instanceof ZodError)
    return reply({ error: `Check the value for ${e.issues[0].path.join(".") || "this form"}.` }, 400);
  if (e instanceof SyntaxError) return reply({ error: "Invalid request body." }, 400);
  console.error("Portal request failed", e instanceof Error ? e.name : "unknown");
  return reply({ error: "Could not load the portal. Check the database and migrations." }, 500);
}
export async function GET(req: NextRequest) {
  try {
    const db = await database();
    const me = await current(db, getSecret(req));
    return reply({ demo: demo(), data: me ? await dashboard(db, me) : null });
  } catch (e) {
    return failure(e);
  }
}

// Single-process starter limit. Put a distributed limit at the edge before deployment.
const attempts = new Map<string, { count: number; until: number }>();
function limit(key: string) {
  const now = Date.now();
  for (const [k, v] of attempts) if (v.until <= now) attempts.delete(k);
  const item = attempts.get(key) ?? { count: 0, until: now + 60000 };
  if (++item.count > 15 || attempts.size > 5000)
    throw new PortalError("Please wait a minute before retrying.", 429);
  attempts.set(key, item);
}
export async function POST(req: NextRequest) {
  try {
    const expected =
      process.env.APP_ORIGIN ||
      (process.env.NODE_ENV === "production" ? null : `http://${req.headers.get("host")}`);
    if (
      !expected ||
      req.headers.get("origin") !== expected ||
      !req.headers.get("content-type")?.startsWith("application/json")
    )
      return reply({ error: "Use the configured portal address." }, 403);
    if (Number(req.headers.get("content-length")) > 16384)
      return reply({ error: "Request too large." }, 413);
    const data = await req.json();
    const db = await database();
    const old = getSecret(req);
    if (data?.action === "logout") {
      if (old) await db.rows("DELETE FROM sessions WHERE digest=$1", [digest(old)]);
      const result = reply({ ok: true });
      result.cookies.set(cookie, "", { ...cookieOptions, maxAge: 0 });
      return result;
    }
    if (data?.action === "login" || data?.action === "claim")
      limit(digest(String(data.email).trim().toLowerCase()));
    const { session, ...results } = await act(db, await current(db, old), data);
    const response = reply(results);
    if (session) {
      if (old) await db.rows("DELETE FROM sessions WHERE digest=$1", [digest(old)]);
      response.cookies.set(cookie, session, { ...cookieOptions, maxAge: lifetime });
    }
    return response;
  } catch (e) {
    return failure(e);
  }
}
