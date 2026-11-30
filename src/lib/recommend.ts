// Personal recommendations for a client: from their saved skin check → services, products and offers.

import { eq } from "drizzle-orm";
import { DB, schema } from "@/db";
import { bestOffer, isFirstVisit, liveOffers, offerAppliesTo, offerLabel } from "./offers";
import { Area, AREA_LABEL, analyzeSkin, areasOfCategory, parseAnswers, rankItems, SkinAnalysis, TARGETS } from "./skin";
import { formatDuration, formatMoney } from "./time";

const MAIN_CATEGORY: Record<Area, RegExp> = { face: /^(skin|facials?)$/i, hair: /^hair$/i, nails: /^nails?$/i };
/** Higher = better "regular care" pick for an area when nothing specific matched. */
function mainScore(s: { category: string; targets: string }, area: Area) {
  return (MAIN_CATEGORY[area].test(s.category.trim()) ? 2 : 0) + (/strong|event/.test(s.targets) ? 0 : 1);
}

export async function getRecommendations(db: DB, userId: string) {
  const row = await db.query.skinProfiles.findFirst({ where: eq(schema.skinProfiles.userId, userId) });
  const answers = row ? parseAnswers(JSON.parse(row.answers)) : null;
  const analysis: SkinAnalysis | null = answers ? analyzeSkin(answers) : null;

  const [services, products, offers, firstVisit] = await Promise.all([
    db.select().from(schema.services).where(eq(schema.services.active, true)),
    db.select().from(schema.products).where(eq(schema.products.active, true)),
    liveOffers(db),
    isFirstVisit(db, userId),
  ]);

  // Only suggest things for the areas the client chose (e.g. Face only → no hair or nail services).
  const inAreas = (category: string) => !analysis || areasOfCategory(category).some((a) => analysis.areas.includes(a));
  const myServices = services.filter((s) => inAreas(s.category));
  let ranked = analysis ? rankItems(myServices, analysis, 6) : [];
  // Every chosen area gets at least one service, even with no concerns (e.g. straight, healthy hair → a cut & style).
  if (analysis) {
    for (const area of analysis.areas) {
      if (ranked.some((r) => areasOfCategory(r.item.category).includes(area))) continue;
      const fallback = myServices
        .filter((s) => areasOfCategory(s.category).length === 1 && areasOfCategory(s.category)[0] === area)
        // The everyday service first: the area's main category (Hair / Skin / Nails), general (no special targets), then the fuller one.
        .sort((a, b) => mainScore(b, area) - mainScore(a, area) || b.priceCents - a.priceCents)[0];
      if (fallback) ranked = [...ranked.slice(0, 5), { item: fallback, score: 0.5, reasons: [`Regular ${AREA_LABEL[area as Area].toLowerCase()} care`] }];
    }
  }

  const recServices = analysis
    ? ranked.map(({ item: s, reasons, score }) => {
        const best = bestOffer(offers, [s], firstVisit);
        return {
          id: s.id,
          name: s.name,
          category: s.category,
          description: s.description,
          durationLabel: formatDuration(s.durationMin),
          priceLabel: formatMoney(s.priceCents),
          offerPriceLabel: best ? formatMoney(s.priceCents - best.discountCents) : null,
          offerTitle: best?.offer.title ?? null,
          reasons,
          score,
        };
      })
    : [];

  let recProducts = analysis ? rankItems(products.filter((p) => inAreas(p.category)), analysis, 8) : [];
  // Sunscreen is part of every skin routine — make sure it's in the list when the face was checked.
  const spf = !analysis?.skinType ? undefined : products.find((p) => p.targets.includes(analysis?.skinType ?? "~") && p.category.toLowerCase().includes("sun"));
  if (analysis && spf && !recProducts.some((r) => r.item.id === spf.id)) recProducts = [...recProducts.slice(0, 7), { item: spf, score: 1, reasons: ["Daily protection"] }];

  const recIds = new Set(recServices.map((s) => s.id));
  const relevantOffers = offers
    .filter((o) => !o.firstVisitOnly || firstVisit)
    .map((o) => {
      const forYou = services.filter((s) => recIds.has(s.id) && offerAppliesTo(o, s)).map((s) => s.name);
      return { id: o.id, title: o.title, description: o.description, label: offerLabel(o), endsOn: o.endsOn, forYou, firstVisitOnly: o.firstVisitOnly };
    })
    .sort((a, b) => b.forYou.length - a.forYou.length);

  return {
    hasProfile: !!analysis,
    updatedAt: row?.updatedAt.toISOString() ?? null,
    answers,
    analysis: analysis && {
      ...analysis,
      concernLabels: analysis.concerns.map((c) => TARGETS[c]),
      hairConcernLabels: analysis.hairConcerns.map((c) => TARGETS[c]),
    },
    services: recServices,
    products: recProducts.map(({ item: p, reasons }) => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      category: p.category,
      description: p.description,
      howToUse: p.howToUse,
      priceLabel: formatMoney(p.priceCents),
      reasons,
    })),
    offers: relevantOffers,
    firstVisit,
  };
}

export type Recommendations = Awaited<ReturnType<typeof getRecommendations>>;
