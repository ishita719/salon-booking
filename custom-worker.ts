// The Cloudflare Worker entry: the website itself (built by OpenNext) plus a timer.
// Every 15 minutes Cloudflare Cron calls /api/cron/reminders, which texts / WhatsApps clients the day before their visit.
// @ts-ignore — created by `opennextjs-cloudflare build`
import { default as handler } from "./.open-next/worker.js";

interface Env {
  CRON_SECRET?: string;
  [key: string]: unknown;
}

export default {
  fetch: handler.fetch,
  async scheduled(_event: unknown, env: Env, ctx: { waitUntil(p: Promise<unknown>): void }) {
    if (!env.CRON_SECRET) return console.error("CRON_SECRET is not set — reminders are off.");
    const req = new Request("https://salon.internal/api/cron/reminders", { method: "POST", headers: { Authorization: `Bearer ${env.CRON_SECRET}` } });
    ctx.waitUntil(handler.fetch(req, env, ctx));
  },
};
