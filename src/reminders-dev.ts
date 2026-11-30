// While developing on your PC (npm run dev), check for appointment reminders to send every 5 minutes.
// On the live site Cloudflare Cron does this instead (see custom-worker.ts).
import { getDb } from "@/db";
import { sendDueReminders } from "@/lib/messages";

export function startDevReminders() {
  const g = globalThis as unknown as { __salonReminderTimer?: ReturnType<typeof setInterval> };
  if (g.__salonReminderTimer) return;
  const run = async () => {
    try {
      const sent = await sendDueReminders(getDb());
      if (sent) console.log(`[reminders] sent ${sent} reminder(s)`);
    } catch (e) {
      console.error("[reminders] check failed:", (e as Error).message);
    }
  };
  g.__salonReminderTimer = setInterval(run, 5 * 60 * 1000);
  setTimeout(run, 15_000);
}
