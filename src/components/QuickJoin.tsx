"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { api } from "@/lib/client";

const SCAN_PAGE = "/account/skin-check?scan=1";

/** What the salon QR code opens when you aren't signed in yet: name + phone, then straight to booking. */
export default function QuickJoin({ expired, next }: { expired?: boolean; next?: string }) {
  const router = useRouter();
  const booking = next === "/book" || next?.startsWith("/book?");
  const [form, setForm] = useState({ name: "", phone: "", email: "" });
  const [busy, setBusy] = useState<false | "book" | "scan">(false);
  const [goal, setGoal] = useState<"book" | "scan">("book");
  const [error, setError] = useState<string | null>(
    expired ? "That login QR has expired or was already used. Log in with your name and phone below, or ask the front desk for a new QR." : null,
  );

  async function join(e: FormEvent) {
    e.preventDefault();
    setBusy(goal);
    setError(null);
    try {
      const r = await api<{ home?: string }>("/api/auth/quick-join", { method: "POST", body: form });
      router.push(goal === "scan" ? SCAN_PAGE : (next ?? r.home ?? "/account"));
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="container section" style={{ maxWidth: 520 }}>
      <div className="card" style={{ padding: 30 }}>
        <div className="eyebrow">Welcome to Maple &amp; Mane</div>
        <h1 style={{ fontSize: "2rem" }}>{booking ? "Book your visit ✦" : "Log in or join ✦"}</h1>
        <p className="muted">
          {booking
            ? "Just your name and phone, then pick your service and time. No password — you'll stay signed in on this phone."
            : "No passwords. Just your name and phone — new or returning. You'll stay signed in on this phone."}
        </p>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <form onSubmit={join}>
          <div className="field">
            <label htmlFor="qj-name">Your name</label>
            <input id="qj-name" type="text" required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <div className="hint">Returning? Use the first name you signed up with.</div>
          </div>
          <div className="field">
            <label htmlFor="qj-phone">Mobile number</label>
            <input id="qj-phone" type="tel" required inputMode="tel" autoComplete="tel" placeholder="604-555-1234" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <div className="hint">We’ll text &amp; WhatsApp your booking confirmation and a reminder the day before.</div>
          </div>
          <div className="field">
            <label htmlFor="qj-email">Email <span className="muted">(optional)</span></label>
            <input id="qj-email" type="email" autoComplete="email" maxLength={120} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <div className="hint">New clients only — for booking confirmations.</div>
          </div>
          <button className="btn btn-lg btn-block" disabled={!!busy} onClick={() => setGoal("book")}>
            {busy === "book" ? "One moment…" : booking ? "Continue to booking →" : "Continue"}
          </button>
          <div className="or-divider"><span>or</span></div>
          <button className="scan-choice" disabled={!!busy} onClick={() => setGoal("scan")}>
            <span className="scan-choice-icon" aria-hidden="true">📷</span>
            <span>
              <strong>{busy === "scan" ? "One moment…" : "Scan my skin & hair first"}</strong>
              <span className="small muted">Your camera checks dry, oily or sensitive skin, hair and nails — then we suggest the best treatments &amp; products. Photos stay on your phone.</span>
            </span>
            <span aria-hidden="true" className="scan-choice-arrow">→</span>
          </button>
        </form>
        <p className="small muted center" style={{ marginTop: 18, marginBottom: 0 }}>
          Work at the salon? <Link href="/team">Team login</Link>
        </p>
      </div>
    </div>
  );
}
