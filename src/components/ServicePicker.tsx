"use client";

import { useState } from "react";
import { categoryPhoto } from "@/lib/photos";
import type { Area } from "@/lib/skin";

/** The services a client can ask for help with, and the areas (questions + scans) each one needs. */
export const SERVICE_CHOICES: { id: string; icon: string; title: string; services: string; photo: string; areas: Area[] }[] = [
  { id: "face", icon: "✨", title: "Face & skin", services: "Facials, peels, skincare", photo: "Skin", areas: ["face"] },
  { id: "hair", icon: "💇", title: "Hair & scalp", services: "Cuts, colour, smoothing & hair treatments", photo: "Hair", areas: ["hair"] },
  { id: "nails", icon: "💅", title: "Hands & nails", services: "Manicures, gel & nail art, hand care", photo: "Nails", areas: ["nails"] },
  { id: "bridal", icon: "👰", title: "Bridal & events", services: "Wedding & party hair + skin prep", photo: "Bridal & Events", areas: ["face", "hair"] },
];
const AREA_ORDER: Area[] = ["face", "hair", "nails"];
const AREA_WORD: Record<Area, string> = { face: "face", hair: "hair", nails: "hands & nails" };

export function areasFor(ids: string[]): Area[] {
  return AREA_ORDER.filter((a) => SERVICE_CHOICES.some((c) => ids.includes(c.id) && c.areas.includes(a)));
}

/** Picks back the cards that match saved areas (for "Edit answers"). */
export function idsForAreas(areas: Area[]): string[] {
  return SERVICE_CHOICES.filter((c) => c.areas.length === 1 && areas.includes(c.areas[0])).map((c) => c.id);
}

/** Step 1 of the skin, hair & nails check: what does the client want help with? Then scan or just answer questions. */
export default function ServicePicker({
  initial,
  preferScan,
  onScan,
  onQuiz,
  onExit,
}: {
  initial: string[];
  preferScan: boolean;
  onScan: (ids: string[]) => void;
  onQuiz: (ids: string[]) => void;
  onExit?: () => void;
}) {
  const [picked, setPicked] = useState<string[]>(initial);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const areas = areasFor(picked);
  return (
    <div className="quiz" style={{ maxWidth: 760 }}>
      <div className="spread small muted">
        <span>Step 1 · choose your services</span>
        {onExit && <button className="linklike small" onClick={onExit}>Exit</button>}
      </div>
      <h2 style={{ marginTop: 8 }}>What would you like help with?</h2>
      <p className="muted" style={{ marginTop: 0 }}>Choose one or more. We&apos;ll only ask about — and scan — what you choose, then suggest the best treatments and products for you.</p>
      <div className="svc-pick-grid" role="group" aria-label="Services you're interested in">
        {SERVICE_CHOICES.map((c) => {
          const on = picked.includes(c.id);
          return (
            <button key={c.id} type="button" className={`svc-pick ${on ? "on" : ""}`} aria-pressed={on} onClick={() => toggle(c.id)}>
              <span className="svc-pick-photo" style={{ backgroundImage: `url(${categoryPhoto(c.photo, 500).src})` }}>
                <span className="svc-pick-check" aria-hidden="true">{on ? "✓" : ""}</span>
              </span>
              <span className="svc-pick-body">
                <strong>{c.icon} {c.title}</strong>
                <small>{c.services}</small>
                <span className="svc-pick-scan">Covers: {c.areas.map((a) => AREA_WORD[a]).join(" + ")}</span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="small muted" style={{ margin: "18px 0 10px" }}>
        {areas.length ? `We'll check your ${areas.map((a) => AREA_WORD[a]).join(", ")}.` : "Pick at least one service."}
      </p>
      <div className={`row svc-pick-actions ${preferScan ? "" : "reverse"}`}>
        <button className={`btn btn-lg ${preferScan ? "" : "btn-ghost"}`} disabled={!areas.length} onClick={() => onScan(picked)}>📷 Scan with camera</button>
        <button className={`btn btn-lg ${preferScan ? "btn-ghost" : ""}`} disabled={!areas.length} onClick={() => onQuiz(picked)}>Answer questions only</button>
      </div>
    </div>
  );
}
