import { verify } from "node:crypto";
import { readFileSync, readlinkSync } from "node:fs";
import postgres from "postgres";

const key = readFileSync(process.cwd() + "/app/api/timezone/public.pem");
const url = process.env.POSTGRES_URL;
const db = url && postgres(url, { prepare: false, max: 1, idle_timeout: 10 });
let localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const local = !process.env.VERCEL;

export async function GET() {
  if (local) {
    // macOS updates this symlink while the running Node process can retain its old zone.
    if (process.platform === "darwin") {
      const zone = readlinkSync("/etc/localtime").split("/zoneinfo/")[1];
      if (zone) localZone = zone;
    }
    return Response.json({ zone: localZone }, { headers: { "Cache-Control": "no-store" } });
  }
  if (db) {
    const [row] = await db`select zone from private.site_clock where id = 1`;
    if (row) return Response.json({ zone: row.zone }, {
      headers: { "Cache-Control": "s-maxage=30" },
    });
  }
  return new Response(null, { status: 503 });
}

export async function POST(req: Request) {
  const signature = req.headers.get("x-clock-signature");
  if (!signature || Number(req.headers.get("content-length")) > 120)
    return new Response(null, { status: 403 });
  const body = await req.text();
  const match = /^(\d{10}):([A-Za-z0-9_+/-]{1,90})$/.exec(body);
  if (!match || Math.abs(Date.now() / 1000 - Number(match[1])) > 300 ||
      !verify("sha256", Buffer.from(body), key, Buffer.from(signature, "base64")))
    return new Response(null, { status: 403 });

  const zone = match[2];
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
  } catch {
    return new Response(null, { status: 400 });
  }
  if (local) localZone = zone;
  else if (db) {
    await db.begin(async sql => {
      await sql`create schema if not exists private`;
      await sql`create table if not exists private.site_clock (
        id integer primary key check (id = 1), zone text not null, synced bigint not null
      )`;
      await sql`revoke all on private.site_clock from public, anon, authenticated`;
      await sql`insert into private.site_clock values (1, ${zone}, ${Number(match[1])})
        on conflict (id) do update set zone = excluded.zone, synced = excluded.synced
        where private.site_clock.synced < excluded.synced`;
    });
  } else return new Response(null, { status: 503 });
  return new Response(null, { status: 204 });
}
