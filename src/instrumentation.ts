// Runs once when the server starts. In local development it starts the reminder timer (src/reminders-dev.ts).
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.NODE_ENV === "development") {
    const { startDevReminders } = await import("./reminders-dev");
    startDevReminders();
  }
}
