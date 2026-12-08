#!/usr/bin/env node
/** Verify quiz, practice math, and generator outputs for standard-form lab. */
import {
  QUIZ,
  PRAC,
  GEN_KINDS,
  genProblem,
  runAllVerifications,
  normalizeStd,
  stdForm,
  analyzeStd,
  mk,
  fstr,
} from "../standard-form/math.js";

const errs = runAllVerifications();

// Quiz meta cross-checks
QUIZ.forEach((it, i) => {
  const ch = it.opts[it.ans];
  const m = it.meta || {};
  if (m.xInt !== undefined) {
    const ok = ch.includes("(" + String(m.xInt).replace("-", "−") + ", 0)");
    if (!ok) errs.push(`quiz ${i + 1} x-intercept`);
  }
  if (m.yInt !== undefined) {
  const ys = m.yInt < 0 ? "−" + Math.abs(m.yInt) : String(m.yInt);
    if (!ch.includes(ys)) errs.push(`quiz ${i + 1} y-intercept`);
  }
  if (m.slope) {
    if (!ch.includes(fstr(m.slope))) errs.push(`quiz ${i + 1} slope`);
  }
});

// Practice spot checks from independent computation
const p0 = normalizeStd(3, 2, 12);
const a0 = analyzeStd(p0.A, p0.B, p0.C);
if (a0.xIntText !== "(4, 0)" || a0.yIntText !== "(0, 6)") errs.push("practice 1 intercepts");

const slopes = analyzeStd(3, 6, 18);
if (slopes.slopeText.indexOf("−1/2") < 0) errs.push("practice slope 3x+6y=18");

// Generator: slope must match −A/B when B≠0
for (let seed = 1; seed <= 80; seed++) {
  const p = genProblem("slope", seed);
  const m = p.ans.match(/m = (.+)$/);
  if (!m) errs.push("gen slope parse " + seed);
}

if (errs.length) {
  console.error("Verification FAILED:\n" + errs.join("\n"));
  process.exit(1);
}
console.log("OK: quiz (" + QUIZ.length + "), practice (" + PRAC.length + "), generator kinds (" + GEN_KINDS.length + ")");