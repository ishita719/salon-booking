import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { ApiError, route } from "@/lib/api";
import { getEnv } from "@/lib/env";
import { sendDueReminders } from "@/lib/messages";
import { codesMatch } from "@/lib/password";

// Sends the day-before SMS + WhatsApp reminders. Protected by CRON_SECRET so nobody else can trigger it.
//   Vercel Cron:     GET once a day (vercel.json) — reminds everyone booked for tomorrow.
//   Cloudflare Cron: POST every 15 minutes (custom-worker.ts) — 24 hours before each visit.
async function authorized(req: Request) {
  const secret = getEnv("CRON_SECRET");
  const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  return !!secret && !!given && (await codesMatch(given, secret));
}

export const POST = route(async (req) => {
  if (!(await authorized(req))) throw new ApiError(401, "Not allowed.");
  return NextResponse.json({ ok: true, sent: await sendDueReminders(getDb()) });
});

export const GET = route(async (req) => {
  if (!(await authorized(req))) throw new ApiError(401, "Not allowed.");
  return NextResponse.json({ ok: true, sent: await sendDueReminders(getDb(), new Date(), { allOfTomorrow: true }) });
});
