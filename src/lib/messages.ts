// Text messages to clients' phones: SMS and WhatsApp, both sent through Twilio (https://www.twilio.com).
// Without Twilio settings (local development) each message is printed to the server console instead,
// so you can see exactly what the client would receive.

import { and, eq, inArray, isNull, lte, gte } from "drizzle-orm";
import type { DB } from "@/db";
import { schema } from "@/db";
import { type AppointmentDTO, type FullAppointment, hydrate, serialize } from "./bookings";
import { ACTIVE_STATUSES, SALON } from "./config";
import { getEnv } from "./env";
import { addDays, minutesUntil, salonNow } from "./time";

/** "604-555-1234" → "+16045551234". Returns null when it can't be a real mobile number. */
export function toE164(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const trimmed = phone.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("+")) return digits.length >= 8 && digits.length <= 15 ? `+${digits}` : null;
  if (digits.length === 10) return `+1${digits}`; // Canada / US
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return null;
}

type Channel = "sms" | "whatsapp";

async function twilioSend(channel: Channel, to: string, body: string): Promise<boolean> {
  const sid = getEnv("TWILIO_ACCOUNT_SID");
  const token = getEnv("TWILIO_AUTH_TOKEN");
  const from = channel === "sms" ? getEnv("TWILIO_SMS_FROM") : getEnv("TWILIO_WHATSAPP_FROM");
  if (!sid || !token || !from) {
    console.log(`\n[${channel === "sms" ? "SMS" : "WhatsApp"} → ${to}]\n${body}\n`);
    return true;
  }
  const prefix = channel === "whatsapp" ? "whatsapp:" : "";
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`, {
      method: "POST",
      headers: { Authorization: `Basic ${btoa(`${sid}:${token}`)}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ To: `${prefix}${to}`, From: `${prefix}${from.replace(/^whatsapp:/, "")}`, Body: body }),
    });
    if (!res.ok) {
      console.error(`${channel} send failed:`, res.status, await res.text());
      return false;
    }
    return true;
  } catch (e) {
    console.error(`${channel} send error:`, e); // never fail a booking because messaging is down
    return false;
  }
}

/** Sends the same message by SMS and WhatsApp. True if at least one went out. */
export async function sendToPhone(phone: string | null | undefined, body: string): Promise<boolean> {
  const to = toE164(phone);
  if (!to) return false;
  const results = await Promise.all([twilioSend("sms", to, body), twilioSend("whatsapp", to, body)]);
  return results.some(Boolean);
}

/** The client's name and phone for a booking (registered client or walk-in guest). */
export function clientContact(a: Pick<FullAppointment, "user" | "guestName" | "guestPhone">): { name: string; phone: string | null } {
  return a.user ? { name: a.user.name, phone: a.user.phone } : { name: a.guestName ?? "there", phone: a.guestPhone ?? null };
}

const firstName = (name: string) => name.trim().split(/\s+/)[0] || "there";
const where = (a: AppointmentDTO) => (a.locationType === "HOME" ? `at your place (${a.address})` : `at our studio, ${SALON.address}`);
const services = (a: AppointmentDTO) => a.items.map((i) => i.name).join(", ");

export const smsText = {
  booked: (name: string, a: AppointmentDTO) =>
    `Hi ${firstName(name)}, your ${SALON.name} appointment is booked ✅\n${a.dateLabel}, ${a.timeLabel}\n${services(a)}\n${where(a)}\nWe'll send a reminder the day before. Questions? ${SALON.phone}`,
  rescheduled: (name: string, a: AppointmentDTO) =>
    `Hi ${firstName(name)}, your ${SALON.name} appointment has moved to ${a.dateLabel}, ${a.timeLabel} (${services(a)}). See you then! ${SALON.phone}`,
  cancelled: (name: string, a: AppointmentDTO) =>
    `Hi ${firstName(name)}, your ${SALON.name} appointment on ${a.dateLabel}, ${a.timeLabel} is cancelled. Book again any time — ${SALON.phone}`,
  reminder: (name: string, a: AppointmentDTO) =>
    `Reminder ⏰ Hi ${firstName(name)}, see you ${a.dateLabel} at ${a.timeLabel} ${where(a)} for ${services(a)}.\nNeed to change it? Call ${SALON.phone}.`,
};

/** How far ahead the reminder goes out. */
export const REMINDER_HOURS_BEFORE = 24;

/**
 * Sends a reminder for every upcoming booking that starts within the next 24 hours and hasn't had one yet.
 * Runs every 15 minutes on Vercel and Cloudflare (or once a day with allOfTomorrow, covering all of tomorrow), and every
 * 5 minutes while developing. Safe to run any time.
 */
export async function sendDueReminders(db: DB, now: Date = new Date(), opts: { allOfTomorrow?: boolean } = {}): Promise<number> {
  const today = salonNow(now).date;
  const rows = await db
    .select()
    .from(schema.appointments)
    .where(
      and(
        inArray(schema.appointments.status, [...ACTIVE_STATUSES]),
        isNull(schema.appointments.reminderSentAt),
        gte(schema.appointments.date, today),
        lte(schema.appointments.date, addDays(today, 2)),
      ),
    );
  const tomorrow = addDays(today, 1);
  const due = rows.filter((r) => {
    const m = minutesUntil(r.date, r.startMin, now);
    if (m <= 0) return false;
    // A once-a-day run (Vercel) reminds everyone booked for tomorrow; frequent runs use the 24-hour window.
    return m <= REMINDER_HOURS_BEFORE * 60 || (!!opts.allOfTomorrow && r.date <= tomorrow);
  });
  let sent = 0;
  for (const a of await hydrate(db, due)) {
    // Mark first so two runs at the same moment can't both send it.
    const claimed = await db
      .update(schema.appointments)
      .set({ reminderSentAt: now })
      .where(and(eq(schema.appointments.id, a.id), isNull(schema.appointments.reminderSentAt)))
      .returning({ id: schema.appointments.id });
    if (!claimed.length) continue;
    const c = clientContact(a);
    if (await sendToPhone(c.phone, smsText.reminder(c.name, serialize(a)))) sent++;
  }
  return sent;
}
