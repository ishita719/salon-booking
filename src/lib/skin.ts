// Online skin & hair check: the questions, the analysis, and the matching of services/products.
// Pure functions (no database) so they're easy to test. Not a medical diagnosis.

export const TARGETS = {
  // skin types
  oily: "Oily skin",
  combination: "Combination skin",
  dry: "Dry skin",
  normal: "Normal skin",
  sensitive: "Sensitive skin",
  // skin concerns
  acne: "Breakouts",
  pores: "Visible pores",
  pigmentation: "Dark spots",
  aging: "Fine lines",
  dullness: "Dullness",
  redness: "Redness",
  dehydration: "Dehydration",
  // hair
  frizz: "Frizz",
  damage: "Damaged hair",
  thinning: "Thinning hair",
  color: "Colour care",
  scalp: "Scalp care",
  curly: "Curls & coils",
  // other
  event: "Special event",
  nails: "Nails",
  strong: "Strong (not for very sensitive skin)",
} as const;
export type Target = keyof typeof TARGETS;
export const TARGET_KEYS = Object.keys(TARGETS) as Target[];

/** The parts of the body a client can ask for help with. Questions, analysis and picks follow the chosen ones. */
export type Area = "face" | "hair" | "nails";
export const ALL_AREAS: Area[] = ["face", "hair", "nails"];
export const AREA_LABEL: Record<Area, string> = { face: "Face & skin", hair: "Hair & scalp", nails: "Hands & nails" };

/** Which areas a service or product category belongs to (owner-added categories we don't recognise count for all). */
export function areasOfCategory(category: string): Area[] {
  const c = category.toLowerCase();
  if (/bridal|event|wedding/.test(c)) return ["face", "hair"];
  if (/nail|hand|mani|pedi/.test(c)) return ["nails"];
  if (/hair|colou?r|treatment|scalp|cut|styl|blow/.test(c)) return ["hair"];
  if (/skin|facial|face|cleans|serum|moistur|sun|toner|mask|eye|lip|brow|lash|makeup|wax/.test(c)) return ["face"];
  return [...ALL_AREAS];
}

export interface Question {
  id: keyof SkinAnswers;
  area?: Area; // only asked when the client chose this area; no area = asked to everyone
  title: string;
  help?: string;
  multi?: boolean;
  max?: number;
  optional?: boolean; // multi-choice that may be left empty
  options: { value: string; label: string; note?: string }[];
}

export interface SkinAnswers {
  skinFeel: "oily" | "combination" | "dry" | "normal";
  pores: "large" | "nose" | "small";
  reactivity: "often" | "sometimes" | "rarely";
  concerns: ("acne" | "pigmentation" | "aging" | "dullness" | "redness" | "dehydration")[];
  age: "under25" | "25to34" | "35to44" | "45plus";
  sun: "daily" | "sometimes" | "never";
  hairType: "straight" | "wavy" | "curly" | "coily";
  hairConcerns: ("frizz" | "damage" | "thinning" | "color" | "scalp")[];
  nailConcerns: ("brittle" | "cuticles" | "dryhands" | "art")[];
  goal: "glow" | "fix" | "event" | "relax";
}

export const QUESTIONS: Question[] = [
  {
    id: "skinFeel",
    area: "face",
    title: "By midday, how does your skin usually feel?",
    help: "Think of a normal day without makeup.",
    options: [
      { value: "oily", label: "Shiny all over", note: "I often blot or powder" },
      { value: "combination", label: "Shiny on forehead and nose only", note: "Cheeks feel normal or dry" },
      { value: "dry", label: "Tight, rough or flaky", note: "I need moisturiser often" },
      { value: "normal", label: "Comfortable and balanced" },
    ],
  },
  {
    id: "pores",
    area: "face",
    title: "How do your pores look?",
    options: [
      { value: "large", label: "Large and visible on most of my face" },
      { value: "nose", label: "Visible mainly on my nose" },
      { value: "small", label: "Barely visible" },
    ],
  },
  {
    id: "reactivity",
    area: "face",
    title: "Does your skin react to new products (stinging, redness, itching)?",
    options: [
      { value: "often", label: "Often — my skin is easily irritated" },
      { value: "sometimes", label: "Sometimes" },
      { value: "rarely", label: "Rarely or never" },
    ],
  },
  {
    id: "concerns",
    area: "face",
    title: "What would you most like to improve?",
    help: "Choose up to 3.",
    multi: true,
    max: 3,
    options: [
      { value: "acne", label: "Breakouts & blackheads" },
      { value: "pigmentation", label: "Dark spots & uneven tone" },
      { value: "aging", label: "Fine lines & firmness" },
      { value: "dullness", label: "Dull, tired-looking skin" },
      { value: "redness", label: "Redness & irritation" },
      { value: "dehydration", label: "Dehydration & tightness" },
    ],
  },
  {
    id: "age",
    area: "face",
    title: "Your age range",
    help: "Skin needs change with age — this helps us fine-tune your routine.",
    options: [
      { value: "under25", label: "Under 25" },
      { value: "25to34", label: "25–34" },
      { value: "35to44", label: "35–44" },
      { value: "45plus", label: "45+" },
    ],
  },
  {
    id: "sun",
    area: "face",
    title: "How often do you wear sunscreen?",
    options: [
      { value: "daily", label: "Every day" },
      { value: "sometimes", label: "Sometimes / only in summer" },
      { value: "never", label: "Rarely or never" },
    ],
  },
  {
    id: "hairType",
    area: "hair",
    title: "Your natural hair type",
    options: [
      { value: "straight", label: "Straight" },
      { value: "wavy", label: "Wavy" },
      { value: "curly", label: "Curly" },
      { value: "coily", label: "Coily / afro-textured" },
    ],
  },
  {
    id: "hairConcerns",
    area: "hair",
    title: "Any hair or scalp concerns?",
    help: "Choose any that apply (or none).",
    multi: true,
    max: 5,
    optional: true,
    options: [
      { value: "frizz", label: "Frizz" },
      { value: "damage", label: "Dry, damaged or breaking hair" },
      { value: "thinning", label: "Thinning or shedding" },
      { value: "color", label: "Colour-treated hair" },
      { value: "scalp", label: "Oily, itchy or flaky scalp" },
    ],
  },
  {
    id: "nailConcerns",
    area: "nails",
    title: "Hands & nails",
    help: "Choose any that apply (or none).",
    multi: true,
    max: 4,
    optional: true,
    options: [
      { value: "brittle", label: "Brittle, splitting or peeling nails" },
      { value: "cuticles", label: "Dry or ragged cuticles" },
      { value: "dryhands", label: "Dry hands" },
      { value: "art", label: "I'd love a fresh manicure or nail art" },
    ],
  },
  {
    id: "goal",
    title: "What's your main goal right now?",
    options: [
      { value: "glow", label: "Healthy glow & maintenance" },
      { value: "fix", label: "Fix a specific concern" },
      { value: "event", label: "Look my best for an event" },
      { value: "relax", label: "Relax and treat myself" },
    ],
  },
];

/** Saved answers: only the questions for the areas the client chose. */
export type SavedAnswers = Partial<SkinAnswers> & Pick<SkinAnswers, "goal" | "hairConcerns" | "nailConcerns"> & { areas: Area[] };

/** The questions for the chosen areas, in order. */
export function questionsFor(areas: readonly Area[]): Question[] {
  return QUESTIONS.filter((q) => !q.area || areas.includes(q.area));
}

/** Checks answers coming from the browser against the allowed options. Returns null if invalid. */
export function parseAnswers(raw: unknown): SavedAnswers | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  // Checks saved before areas existed covered everything.
  const areas = Array.isArray(r.areas) ? ALL_AREAS.filter((a) => (r.areas as unknown[]).includes(a)) : [...ALL_AREAS];
  if (!areas.length) return null;
  const out: Record<string, unknown> = { areas, hairConcerns: [], nailConcerns: [] };
  for (const q of questionsFor(areas)) {
    const allowed = q.options.map((o) => o.value);
    const v = r[q.id];
    if (q.multi) {
      if (v === undefined && q.optional) {
        out[q.id] = []; // older saved checks don't have every optional question
        continue;
      }
      if (!Array.isArray(v)) return null;
      const vals = [...new Set(v.filter((x): x is string => typeof x === "string" && allowed.includes(x)))].slice(0, q.max ?? 5);
      if (q.id === "concerns" && vals.length === 0) return null;
      out[q.id] = vals;
    } else {
      if (typeof v !== "string" || !allowed.includes(v)) return null;
      out[q.id] = v;
    }
  }
  return out as unknown as SavedAnswers;
}

export interface SkinAnalysis {
  areas: Area[];
  skinType: "oily" | "combination" | "dry" | "normal" | null; // null when the face wasn't checked
  sensitivity: "high" | "medium" | "low" | null;
  concerns: Target[];
  hairType: string | null;
  hairConcerns: Target[];
  nailLabels: string[]; // hands & nails answers, as readable labels
  needs: Target[]; // everything we try to match services/products against
  headline: string;
  summary: string;
  routine: { am: string[]; pm: string[]; hair: string[]; nails: string[]; weekly: string[] };
  tips: string[];
}

const NAIL_LABEL = { brittle: "Brittle nails", cuticles: "Dry cuticles", dryhands: "Dry hands", art: "Manicure / nail art" } as const;
const SKIN_LABEL = { oily: "oily", combination: "combination", dry: "dry", normal: "balanced (normal)" };

const HAIR_LABEL = { straight: "straight", wavy: "wavy", curly: "curly", coily: "coily / afro-textured" } as const;

export function analyzeSkin(a: SavedAnswers): SkinAnalysis {
  const face = a.areas.includes("face") && !!a.skinFeel;
  const hair = a.areas.includes("hair") && !!a.hairType;
  const nailsOn = a.areas.includes("nails");

  // ---- face & skin
  const skinType = face ? a.skinFeel! : null;
  const sensitivity = !face ? null : a.reactivity === "often" ? "high" : a.reactivity === "sometimes" ? "medium" : "low";
  const concerns = new Set<Target>(face ? (a.concerns ?? []) : []);
  if (face) {
    if (a.pores === "large" || (a.pores === "nose" && (skinType === "oily" || skinType === "combination"))) concerns.add("pores");
    if (skinType === "dry") concerns.add("dehydration");
    if ((a.age === "35to44" || a.age === "45plus") && a.sun !== "daily") concerns.add("aging");
    if (a.reactivity === "often") concerns.add("redness");
  }

  // ---- hair
  const hairConcerns = new Set<Target>(hair ? a.hairConcerns : []);
  if (hair && (a.hairType === "curly" || a.hairType === "coily")) hairConcerns.add("curly");

  // ---- hands & nails
  const nails = nailsOn ? (a.nailConcerns ?? []) : [];

  const needs = new Set<Target>([...(skinType ? [skinType] : []), ...concerns, ...hairConcerns]);
  if (nailsOn) needs.add("nails");
  if (sensitivity === "high") needs.add("sensitive");
  if (a.goal === "event") needs.add("event");

  // ---- headline + summary (only about what was checked)
  const top = [...concerns].slice(0, 2).map((c) => TARGETS[c].toLowerCase());
  const hairTop = [...hairConcerns].filter((c) => c !== "curly").slice(0, 2).map((c) => TARGETS[c].toLowerCase());
  let headline: string;
  if (face) headline = `${sensitivity === "high" ? "Sensitive, " : ""}${SKIN_LABEL[skinType!]} skin${top.length ? ` focused on ${top.join(" & ")}` : ""}`;
  else if (hair) headline = `${HAIR_LABEL[a.hairType!]} hair${hairTop.length ? ` — focus on ${hairTop.join(" & ")}` : ""}`;
  else headline = nails.length ? `Hands & nails: ${nails.map((n) => NAIL_LABEL[n].toLowerCase()).slice(0, 2).join(" & ")}` : "Healthy hands & nails";

  const summary: string[] = [];
  if (face) {
    summary.push(`Your answers point to ${SKIN_LABEL[skinType!]} skin with ${sensitivity} sensitivity.`);
    if (concerns.size) summary.push(`We'll focus on ${[...concerns].map((c) => TARGETS[c].toLowerCase()).join(", ")}.`);
  }
  if (hair) summary.push(`Your hair is ${HAIR_LABEL[a.hairType!]}${hairTop.length ? `, and we'll help with ${hairTop.join(" and ")}` : ""}.`);
  if (nailsOn) summary.push(nails.length ? `For your hands & nails: ${nails.map((n) => NAIL_LABEL[n].toLowerCase()).join(", ")}.` : "Your hands & nails look after themselves — a regular manicure keeps them that way.");
  summary.push("Your stylist will confirm this in person at your visit.");

  // ---- routine
  const am: string[] = [];
  const pm: string[] = [];
  if (face) {
    const cleanser = skinType === "oily" || skinType === "combination" ? (sensitivity === "high" ? "a gentle gel cleanser" : "a clarifying gel cleanser") : "a creamy, non-foaming cleanser";
    const moisturiser = skinType === "oily" ? "an oil-free gel moisturiser" : skinType === "dry" ? "a rich barrier cream" : "a light lotion";
    am.push(`Cleanse with ${cleanser}`);
    if (concerns.has("pigmentation") || concerns.has("dullness")) am.push(sensitivity === "high" ? "Hydrating serum (introduce vitamin C slowly)" : "Vitamin C serum for brightness");
    else if (concerns.has("acne") || concerns.has("pores")) am.push("Niacinamide serum to balance oil");
    else am.push("Hyaluronic serum for hydration");
    am.push(`Finish with ${moisturiser}`, "Mineral SPF 30–50, every day — even when it's cloudy");

    pm.push(`Cleanse with ${cleanser} (double-cleanse if you wore SPF or makeup)`);
    if (concerns.has("aging") || concerns.has("pigmentation")) pm.push(sensitivity === "high" ? "Calming serum; ask us before starting retinoids" : "Gentle retinal 2–3 nights a week, building up slowly");
    else if (concerns.has("acne")) pm.push("Niacinamide or a light salicylic treatment on breakout areas");
    else pm.push("Hydrating serum");
    pm.push(skinType === "dry" || concerns.has("dehydration") ? "Rich barrier cream" : moisturiser.replace(/^an? /, "A "));
  }

  const hairCare: string[] = [];
  if (hair) {
    hairCare.push(hairConcerns.has("scalp") ? "Wash with a clarifying scalp shampoo, massaging the scalp for 2 minutes" : hairConcerns.has("color") ? "Wash with a sulphate-free, colour-safe shampoo 2–3 times a week" : "Wash 2–3 times a week with a gentle shampoo and conditioner");
    if (hairConcerns.has("curly")) hairCare.push("Leave-in conditioner and curl cream on soaking-wet hair; scrunch, then diffuse or air-dry");
    if (hairConcerns.has("frizz")) hairCare.push("A drop or two of hair oil on mid-lengths and ends");
    if (hairConcerns.has("damage") || hairConcerns.has("color")) hairCare.push("Heat protectant every time you blow-dry or straighten");
    if (hairConcerns.has("thinning")) hairCare.push("Loose hairstyles and a satin pillowcase to reduce breakage");
    if (hairCare.length === 1) hairCare.push("A trim every 8–10 weeks keeps ends healthy");
  }

  const nailCare: string[] = [];
  if (nailsOn) {
    nailCare.push("Hand cream after every hand wash");
    if (nails.includes("cuticles") || nails.includes("brittle")) nailCare.push("Cuticle oil every night; file nails in one direction");
    if (nails.includes("dryhands")) nailCare.push("Overnight hand mask: rich hand cream under cotton gloves");
    if (nails.includes("art")) nailCare.push("Top coat every 2–3 days keeps polish and nail art glossy longer");
  }

  const weekly: string[] = [];
  if (face && sensitivity !== "high" && (skinType === "oily" || concerns.has("pores"))) weekly.push("Clay mask once a week");
  if (face && sensitivity !== "high" && concerns.has("dullness")) weekly.push("Gentle exfoliation once a week");
  if (face && (skinType === "dry" || concerns.has("dehydration"))) weekly.push("Overnight hydrating mask 1–2 times a week");
  if (hairConcerns.has("damage") || hairConcerns.has("color") || hairConcerns.has("frizz")) weekly.push("Bond-repair or deep-conditioning hair mask");
  if (hairConcerns.has("scalp") || hairConcerns.has("thinning")) weekly.push("Scalp scrub or massage to boost circulation");
  if (nailsOn) weekly.push("Push back cuticles gently after a warm soak");

  const tips: string[] = [];
  if (face && a.sun !== "daily") tips.push("Daily sunscreen is the single biggest thing you can do for dark spots and fine lines.");
  if (sensitivity === "high") tips.push("Patch-test new products on your jaw for 48 hours, and introduce one new product at a time.");
  if (concerns.has("acne")) tips.push("Avoid picking — and change pillowcases twice a week.");
  if (skinType === "dry") tips.push("Apply moisturiser on slightly damp skin to lock hydration in.");
  if (hairConcerns.has("curly")) tips.push("Detangle curls only when wet and conditioned, using fingers or a wide-tooth comb.");
  if (hairConcerns.has("color")) tips.push("Wash colour-treated hair in lukewarm water and use a sulphate-free shampoo.");
  if (nails.includes("brittle")) tips.push("Wear gloves for dishes and cleaning — water and detergent make nails peel.");

  return {
    areas: a.areas,
    skinType,
    sensitivity,
    concerns: [...concerns],
    hairType: hair ? a.hairType! : null,
    hairConcerns: [...hairConcerns],
    nailLabels: nails.map((n) => NAIL_LABEL[n]),
    needs: [...needs],
    headline: headline.charAt(0).toUpperCase() + headline.slice(1),
    summary: summary.join(" "),
    routine: { am, pm, hair: hairCare, nails: nailCare, weekly },
    tips,
  };
}

const WEIGHT: Partial<Record<Target, number>> = { oily: 1.5, combination: 1.5, dry: 1.5, normal: 1, sensitive: 2.5 };

/** How well an item (service/product) matches the client's needs, with human-readable reasons. */
export function matchItem(itemTargets: string, analysis: Pick<SkinAnalysis, "needs" | "sensitivity">) {
  const targets = itemTargets.split(",").map((t) => t.trim()).filter(Boolean) as Target[];
  if (analysis.sensitivity === "high" && targets.includes("strong")) return { score: 0, reasons: [] as string[] };
  let score = 0;
  const reasons: string[] = [];
  for (const t of targets) {
    if (t === "strong" || !analysis.needs.includes(t)) continue;
    score += WEIGHT[t] ?? 2;
    reasons.push(TARGETS[t]);
  }
  return { score, reasons };
}

/**
 * Ranks items by match score (best first), dropping items that don't match at all. With a `category`, the best
 * item of each category comes first, so skin, hair, colour and nails each get a pick before any area gets a second.
 */
export function rankItems<T extends { targets: string; category?: string }>(items: T[], analysis: Pick<SkinAnalysis, "needs" | "sensitivity">, limit: number) {
  const ranked = items
    .map((item) => ({ item, ...matchItem(item.targets, analysis) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  const firsts = ranked.filter((r) => {
    const c = r.item.category;
    if (!c || seen.has(c)) return false;
    seen.add(c);
    return true;
  });
  const rest = ranked.filter((r) => !firsts.includes(r));
  return [...firsts.slice(0, limit), ...rest]
    .slice(0, limit)
    .sort((a, b) => b.score - a.score);
}
