import assert from "node:assert/strict";
import { test } from "node:test";
import { analyzeSkin, areasOfCategory, parseAnswers, questionsFor } from "../src/lib/skin";

test("only the chosen areas' questions are asked", () => {
  const face = questionsFor(["face"]).map((q) => q.id);
  assert.ok(face.includes("skinFeel") && face.includes("goal"));
  assert.ok(!face.includes("hairType") && !face.includes("hairConcerns") && !face.includes("nailConcerns"));
  const hair = questionsFor(["hair"]).map((q) => q.id);
  assert.deepEqual(hair, ["hairType", "hairConcerns", "goal"]);
  assert.deepEqual(questionsFor(["nails"]).map((q) => q.id), ["nailConcerns", "goal"]);
});

test("face-only answers are valid without hair answers, and the result is about skin only", () => {
  const ans = parseAnswers({ areas: ["face"], skinFeel: "dry", pores: "small", reactivity: "rarely", concerns: ["dullness"], age: "25to34", sun: "daily", goal: "glow" });
  assert.ok(ans);
  const a = analyzeSkin(ans!);
  assert.equal(a.hairType, null);
  assert.equal(a.routine.hair.length, 0);
  assert.equal(a.routine.nails.length, 0);
  assert.ok(a.routine.am.length > 0);
  assert.ok(!a.needs.includes("nails"));
});

test("hair-only answers skip skin entirely", () => {
  const ans = parseAnswers({ areas: ["hair"], hairType: "curly", hairConcerns: ["frizz"], goal: "fix" });
  assert.ok(ans);
  const a = analyzeSkin(ans!);
  assert.equal(a.skinType, null);
  assert.equal(a.sensitivity, null);
  assert.equal(a.routine.am.length, 0);
  assert.ok(a.routine.hair.length > 0);
  assert.match(a.headline, /curly hair/i);
  assert.ok(a.needs.includes("frizz") && a.needs.includes("curly"));
});

test("a chosen area's questions are still required", () => {
  assert.equal(parseAnswers({ areas: ["hair"], goal: "fix" }), null); // no hair type
  assert.equal(parseAnswers({ areas: [], goal: "fix" }), null);
});

test("service categories map to areas", () => {
  assert.deepEqual(areasOfCategory("Skin"), ["face"]);
  assert.deepEqual(areasOfCategory("Colour"), ["hair"]);
  assert.deepEqual(areasOfCategory("Treatments"), ["hair"]);
  assert.deepEqual(areasOfCategory("Nails"), ["nails"]);
  assert.deepEqual(areasOfCategory("Bridal & Events"), ["face", "hair"]);
  assert.deepEqual(areasOfCategory("Hair care"), ["hair"]);
  assert.deepEqual(areasOfCategory("Sun care"), ["face"]);
});
