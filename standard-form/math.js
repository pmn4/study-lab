/* Standard form: Ax + By = C — helpers, data, generator, verification */

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

function lcm(a, b) {
  return Math.abs((a * b) / gcd(a, b)) || 1;
}

function mk(n, d) {
  const g = gcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  return { n: (s * n) / g, d: (s * d) / g };
}

function fstr(f) {
  const body = f.d === 1 ? String(Math.abs(f.n)) : Math.abs(f.n) + "/" + f.d;
  return (f.n < 0 ? "−" : "") + body;
}

function pn(n) {
  return n < 0 ? "(−" + Math.abs(n) + ")" : String(n);
}

function sn(n) {
  if (Math.abs(n - Math.round(n)) < 1e-9) n = Math.round(n);
  return n < 0 ? "−" + Math.abs(n) : String(n);
}

function linTerm(c, v) {
  if (c === 0) return "";
  if (c === 1) return v;
  if (c === -1) return "−" + v;
  return sn(c) + v;
}

function stdForm(A, B, C) {
  if (A === 0 && B === 0) return "0 = " + sn(C);
  let left = "";
  if (A !== 0) left = linTerm(A, "x");
  if (B !== 0) {
    const bt = linTerm(B, "y");
    if (left === "") left = bt;
    else left += B > 0 ? " + " + bt : " − " + linTerm(-B, "y");
  }
  return left + " = " + sn(C);
}

function eqStr(m, b) {
  const mf = typeof m === "object" ? m : mk(Math.round(m * 1000), 1000);
  const bf = typeof b === "object" ? b : { n: b, d: 1 };
  let sp = "";
  if (mf.n === 0) sp = "";
  else if (mf.n === 1 && mf.d === 1) sp = "x";
  else if (mf.n === -1 && mf.d === 1) sp = "−x";
  else if (mf.d === 1) sp = fstr(mf) + "x";
  else sp = "(" + fstr(mf) + ")x";
  if (sp === "") return "y = " + fstr(bf);
  if (bf.n === 0) return "y = " + sp;
  return "y = " + sp + (bf.n > 0 ? " + " + fstr(bf) : " − " + fstr({ n: -bf.n, d: bf.d }));
}

function clipSeg(x0, y0, x1, y1, xmin, xmax, ymin, ymax) {
  let t0 = 0,
    t1 = 1;
  const dx = x1 - x0,
    dy = y1 - y0;
  const p = [-dx, dx, -dy, dy];
  const q = [x0 - xmin, xmax - x0, y0 - ymin, ymax - y0];
  for (let i = 0; i < 4; i++) {
    const pi = p[i],
      qi = q[i];
    if (pi === 0) {
      if (qi < 0) return null;
    } else {
      const t = qi / pi;
      if (pi < 0) {
        if (t > t1) return null;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return null;
        if (t < t1) t1 = t;
      }
    }
  }
  return [x0 + t0 * dx, y0 + t0 * dy, x0 + t1 * dx, y0 + t1 * dy];
}

/** Reduce & convention: A ≥ 0, not all coefs zero, gcd = 1 */
function normalizeStd(A, B, C) {
  let a = A,
    b = B,
    c = C;
  if (a === 0 && b === 0) return { A: 0, B: 0, C: c };
  let g = gcd(gcd(a, b), c) || 1;
  a /= g;
  b /= g;
  c /= g;
  if (a < 0 || (a === 0 && b < 0)) {
    a = -a;
    b = -b;
    c = -c;
  }
  return { A: a, B: b, C: c };
}

function analyzeStd(A, B, C) {
  const n = normalizeStd(A, B, C);
  A = n.A;
  B = n.B;
  C = n.C;
  const eq = stdForm(A, B, C);
  const lines = [];
  const pts = [];
  let xIntText = "—",
    yIntText = "—",
    slopeText = "—",
    siText = "—",
    note = "";

  if (A === 0 && B === 0) {
    return { eq, xIntText, yIntText, slopeText, siText, note: "Not a line unless C = 0.", lines, pts };
  }
  if (B === 0 && A !== 0) {
    const xv = C / A;
    note = "B = 0: vertical line x = " + sn(xv) + ". Slope is undefined.";
    xIntText = "(" + sn(xv) + ", 0) — same x everywhere";
    yIntText = "none (never crosses the y-axis)";
    slopeText = "undefined";
    siText = "not in y = mx + b form";
    lines.push({ v: xv });
    pts.push({ x: xv, y: -2, l: "x = " + sn(xv) });
    return { eq, xIntText, yIntText, slopeText, siText, note, lines, pts };
  }
  if (A === 0 && B !== 0) {
    const yv = C / B;
    note = "A = 0: horizontal line y = " + sn(yv) + ". Slope is 0.";
    xIntText = yv === 0 ? "(0, 0)" : "none (unless y = 0)";
    yIntText = "(0, " + sn(yv) + ")";
    slopeText = "0";
    siText = "y = " + sn(yv);
    lines.push({ m: 0, b: yv });
    pts.push({ x: 0, y: yv, l: "(0, " + sn(yv) + ")" });
    if (yv !== 0 && A === 0) {
      xIntText = "none (parallel to x-axis)";
    }
    return { eq, xIntText, yIntText, slopeText, siText, note, lines, pts };
  }

  const xInt = C / A;
  const yInt = C / B;
  const m = mk(-A, B);
  const bb = mk(C, B);
  xIntText = "(" + sn(xInt) + ", 0)";
  yIntText = "(0, " + sn(yInt) + ")";
  slopeText = fstr(m) + "  (from −A/B = −" + sn(A) + "/" + pn(B) + ")";
  siText = eqStr(m, bb);
  lines.push({ m: m.n / m.d, b: bb.n / bb.d });
  if (Math.abs(xInt) <= 12) pts.push({ x: xInt, y: 0, l: "(" + sn(xInt) + ", 0)" });
  if (Math.abs(yInt) <= 12) pts.push({ x: 0, y: yInt, l: "(0, " + sn(yInt) + ")" });
  return { eq, xIntText, yIntText, slopeText, siText, note, lines, pts };
}

function stdToSISteps(A, B, C) {
  const n = normalizeStd(A, B, C);
  A = n.A;
  B = n.B;
  C = n.C;
  const steps = [];
  steps.push({ title: "Start", detail: stdForm(A, B, C) });
  if (B === 0) {
    steps.push({ title: "Special case", detail: "B = 0, so this is vertical: x = " + sn(C / A) + ". No slope-intercept form." });
    return steps;
  }
  if (A === 0) {
    steps.push({ title: "Special case", detail: "A = 0, so y = " + sn(C / B) + " already." });
    return steps;
  }
  const ax = linTerm(A, "x");
  steps.push({
    title: "Isolate the y-term",
    detail: (A > 0 ? "Subtract " : "Add ") + ax + (A > 0 ? " from" : " to") + " both sides: " + linTerm(B, "y") + " = " + linTerm(-A, "x") + (C >= 0 ? " + " + C : " − " + -C) + ".",
  });
  const m = mk(-A, B);
  const bb = mk(C, B);
  const flip = B < 0 ? " Dividing by a negative flips every sign." : "";
  steps.push({
    title: "Divide by B",
    detail: "Divide every term by " + sn(B) + ":" + flip + " y = " + eqStr(m, bb).slice(4) + ".",
  });
  steps.push({ title: "Read off", detail: "Slope m = " + fstr(m) + ", y-intercept b = " + fstr(bb) + "." });
  return steps;
}

function siToStdSteps(mNum, mDen, bNum) {
  const steps = [];
  const mf = mk(mNum, mDen);
  const bf = { n: bNum, d: 1 };
  steps.push({ title: "Start", detail: eqStr(mf, bf) });
  const a = -mf.n;
  const b = mf.d;
  const c = bNum * mf.d - mf.n * 0;
  const c2 = mf.d * bNum;
  if (mf.d !== 1) {
    steps.push({
      title: "Clear fractions",
      detail: "Multiply by " + mf.d + ": " + linTerm(-mf.n, "x") + " + " + linTerm(mf.d, "y") + " = " + sn(mf.d * bNum) + ".",
    });
  } else {
    steps.push({ title: "Move x-term", detail: linTerm(-mf.n, "x") + " + y = " + sn(bNum) + "." });
  }
  const norm = normalizeStd(a, b, c2);
  if (a < 0) {
    steps.push({ title: "Make A positive", detail: "Multiply by −1: " + stdForm(norm.A, norm.B, norm.C) + "." });
  } else if (gcd(gcd(a, b), c2) > 1) {
    steps.push({ title: "Reduce gcd", detail: "Divide by " + gcd(gcd(a, b), c2) + ": " + stdForm(norm.A, norm.B, norm.C) + "." });
  }
  steps.push({ title: "Standard form", detail: stdForm(norm.A, norm.B, norm.C) });
  return steps;
}

function coverUpSteps(A, B, C) {
  const n = normalizeStd(A, B, C);
  A = n.A;
  B = n.B;
  C = n.C;
  const steps = [];
  steps.push({ title: "Equation", detail: stdForm(A, B, C) });
  if (B === 0 && A !== 0) {
    steps.push({ title: "Cover-up", detail: "Set y = 0: " + linTerm(A, "x") + " = " + sn(C) + ", so x = " + sn(C / A) + ". The line is vertical." });
    return steps;
  }
  if (A === 0 && B !== 0) {
    steps.push({ title: "y-intercept", detail: "Set x = 0 (cover the x-term): " + linTerm(B, "y") + " = " + sn(C) + ", so y = " + sn(C / B) + "." });
    steps.push({ title: "Plot", detail: "Plot (0, " + sn(C / B) + ") and draw a horizontal line." });
    return steps;
  }
  steps.push({ title: "y-intercept (cover x)", detail: "Set x = 0: " + linTerm(B, "y") + " = " + sn(C) + ", so y = " + sn(C / B) + ". Point (0, " + sn(C / B) + ")." });
  steps.push({ title: "x-intercept (cover y)", detail: "Set y = 0: " + linTerm(A, "x") + " = " + sn(C) + ", so x = " + sn(C / A) + ". Point (" + sn(C / A) + ", 0)." });
  steps.push({ title: "Draw", detail: "Plot both intercepts and connect them with a straight line." });
  return steps;
}

function lineFromTwoPoints(x1, y1, x2, y2) {
  const A = y2 - y1;
  const B = -(x2 - x1);
  const C = A * x1 + B * y1;
  const norm = normalizeStd(A, B, C);
  const m = B !== 0 ? mk(-norm.A, norm.B) : null;
  const steps =
    B === 0
      ? ["Same x-values: vertical line x = " + sn(x1) + ".", stdForm(norm.A, norm.B, norm.C)]
      : [
          "Slope m = (" + sn(y2) + " − " + pn(y1) + ")/(" + sn(x2) + " − " + pn(x1) + ") = " + fstr(mk(y2 - y1, x2 - x1)) + ".",
          "Build Ax + By = C using both points.",
          stdForm(norm.A, norm.B, norm.C),
        ];
  return { A: norm.A, B: norm.B, C: norm.C, steps };
}

function lineFromPointSlope(x1, y1, mNum, mDen) {
  const m = mk(mNum, mDen);
  const A = -m.n;
  const B = m.d;
  const C = m.d * y1 - m.n * x1;
  const norm = normalizeStd(A, B, C);
  const steps = [
    "Point-slope: y − " + pn(y1) + " = " + fstr(m) + "(x − " + pn(x1) + ").",
    "Distribute, move x-terms, clear fractions if needed.",
    stdForm(norm.A, norm.B, norm.C),
  ];
  return { A: norm.A, B: norm.B, C: norm.C, steps };
}

/* ---------- generator ---------- */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function genProblem(kind, seed) {
  const r = rng(seed);
  const ri = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = (a) => a[ri(0, a.length - 1)];
  const nz = (lo, hi) => {
    let v = 0;
    while (v === 0) v = ri(lo, hi);
    return v;
  };
  const randStd = () => {
    let A = ri(-5, 5),
      B = ri(-5, 5);
    while (A === 0 && B === 0) B = nz(-5, 5);
    const C = ri(-12, 12) || 1;
    return normalizeStd(A, B, C);
  };

  if (kind === "intercepts") {
    const { A, B, C } = randStd();
    if (B === 0 || A === 0) return genProblem(kind, seed + 1);
    return {
      q: "For " + stdForm(A, B, C) + ", find the x- and y-intercepts.",
      steps: coverUpSteps(A, B, C).map((s) => s.detail),
      ans: "x-int (" + sn(C / A) + ", 0); y-int (0, " + sn(C / B) + ")",
    };
  }
  if (kind === "slope") {
    const { A, B, C } = randStd();
    if (B === 0) return genProblem(kind, seed + 7);
    const m = mk(-A, B);
    return {
      q: "What is the slope of the line " + stdForm(A, B, C) + "?",
      steps: ["Rewrite as y = … : slope = −A/B = −(" + sn(A) + ")/(" + pn(B) + ") = " + fstr(m) + "."],
      ans: "m = " + fstr(m),
    };
  }
  if (kind === "toSI") {
    const { A, B, C } = randStd();
    if (B === 0) return genProblem(kind, seed + 3);
    const m = mk(-A, B);
    const bb = mk(C, B);
    return {
      q: "Convert " + stdForm(A, B, C) + " to slope-intercept form.",
      steps: stdToSISteps(A, B, C).map((s) => s.title + ": " + s.detail),
      ans: eqStr(m, bb),
    };
  }
  if (kind === "toStd") {
    const mN = nz(-4, 4);
    const mD = pick([1, 2, 3]);
    const b = ri(-6, 6);
    const norm = normalizeStd(-mN, mD, Math.round(b * mD));
    return {
      q: "Write " + eqStr(mk(mN, mD), { n: b, d: 1 }) + " in standard form (A positive, integers, gcd 1).",
      steps: siToStdSteps(mN, mD, b).map((s) => s.detail),
      ans: stdForm(norm.A, norm.B, norm.C),
    };
  }
  if (kind === "graph") {
    const { A, B, C } = randStd();
    if (B === 0 || A === 0) return genProblem(kind, seed + 5);
    const an = analyzeStd(A, B, C);
    const fig = {
      xr: [-8, 8],
      yr: [-8, 8],
      xs: 1,
      ys: 1,
      lines: an.lines,
      pts: an.pts,
    };
    return {
      q: "Write the equation of the line shown in standard form.",
      fig,
      steps: ["y-intercept (0, " + sn(C / B) + "), x-intercept (" + sn(C / A) + ", 0).", "Standard form: " + stdForm(A, B, C)],
      ans: stdForm(A, B, C),
    };
  }
  if (kind === "twoPts") {
    const x1 = ri(-4, 4),
      y1 = ri(-4, 4);
    let x2 = x1,
      y2 = y1;
    while (x2 === x1 && y2 === y1) {
      x2 = ri(-4, 4);
      y2 = ri(-4, 4);
    }
    const L = lineFromTwoPoints(x1, y1, x2, y2);
    return {
      q: "Write standard form for the line through (" + sn(x1) + ", " + sn(y1) + ") and (" + sn(x2) + ", " + sn(y2) + ").",
      steps: L.steps,
      ans: stdForm(L.A, L.B, L.C),
    };
  }
  if (kind === "pointSlope") {
    const x1 = ri(-3, 3),
      y1 = ri(-4, 4);
    const mN = nz(-3, 3);
    const mD = pick([1, 2]);
    const L = lineFromPointSlope(x1, y1, mN, mD);
    return {
      q: "Line through (" + sn(x1) + ", " + sn(y1) + ") with slope " + fstr(mk(mN, mD)) + ". Write standard form.",
      steps: L.steps,
      ans: stdForm(L.A, L.B, L.C),
    };
  }
  if (kind === "word") {
    const adult = pick([10, 12, 15]);
    const child = pick([6, 8, 5]);
    const a = ri(2, 6);
    const c = ri(2, 8);
    const Ctot = adult * a + child * c;
    const norm = normalizeStd(adult, child, Ctot);
    return {
      q: "Adult tickets cost $" + adult + " and child tickets cost $" + child + ". You buy " + a + " adult and " + c + " child tickets for $" + Ctot + " total. Which equation models this?",
      steps: [
        adult + "a + " + child + "c = " + Ctot + ".",
        "Can also write " + stdForm(norm.A, norm.B, norm.C) + " with positive A and reduced coefficients.",
      ],
      ans: stdForm(adult, child, Ctot),
    };
  }
  const { A, B, C } = randStd();
  return {
    q: "Use cover-up on " + stdForm(A, B, C) + ". What is the y-intercept?",
    steps: coverUpSteps(A, B, C).map((s) => s.detail),
    ans: B === 0 ? "horizontal y = " + sn(C / B) : "(0, " + sn(C / B) + ")",
  };
}

const GEN_KINDS = [
  { k: "intercepts", label: "Find intercepts" },
  { k: "slope", label: "Find slope" },
  { k: "toSI", label: "Standard → slope-intercept" },
  { k: "toStd", label: "Slope-intercept → standard" },
  { k: "graph", label: "Equation from graph" },
  { k: "twoPts", label: "Line through two points" },
  { k: "pointSlope", label: "Point and slope" },
  { k: "word", label: "Word problem" },
  { k: "coverUp", label: "Cover-up method" },
];

const MISTAKES = [
  {
    title: "Slope = A/B instead of −A/B",
    detail: "From Ax + By = C you get By = −Ax + C, so y = (−A/B)x + C/B. The slope is −A over B, not A over B.",
  },
  {
    title: "Sign errors when dividing by negative B",
    detail: "If −4y = 2x + 8, dividing by −4 flips both terms: y = (−1/2)x − 2. Every term on the right changes sign.",
  },
  {
    title: "Forgetting to divide every term",
    detail: "2x + 4y = 12 → 4y = −2x + 12 → y = (−1/2)x + 3. The 12 is divided too, not left alone.",
  },
  {
    title: "Leaving A negative",
    detail: "−2x + 3y = 6 is true, but standard form in many classes wants A ≥ 0. Multiply by −1: 2x − 3y = −6.",
  },
  {
    title: "Mixing up intercepts",
    detail: "x-intercept: set y = 0 and solve for x. y-intercept: set x = 0 and solve for y. (C/A, 0) is not the y-intercept.",
  },
  {
    title: "Not clearing fractions",
    detail: "y = (2/3)x − 5 becomes standard form by multiplying by 3: −2x + 3y = −15, then fix signs and gcd.",
  },
];

const QUIZ = [
  {
    q: "What is the x-intercept of 2x + 3y = 12?",
    opts: ["(0, 4)", "(6, 0)", "(4, 0)", "(0, 6)"],
    ans: 1,
    why: "Set y = 0: 2x = 12, so x = 6. The x-intercept is (6, 0).",
    fig: null,
    meta: { xInt: 6 },
  },
  {
    q: "What is the y-intercept of 4x − 2y = 8?",
    opts: ["(0, 4)", "(0, −4)", "(2, 0)", "(0, 8)"],
    ans: 1,
    why: "Set x = 0: −2y = 8, so y = −4. Point (0, −4).",
    fig: null,
    meta: { yInt: -4 },
  },
  {
    q: "What is the slope of 3x + 6y = 18?",
    opts: ["−1/2", "1/2", "−3", "3"],
    ans: 0,
    why: "Slope = −A/B = −3/6 = −1/2.",
    fig: null,
    meta: { slope: mk(-1, 2) },
  },
  {
    q: "Which is 2x + 4y = 8 in slope-intercept form?",
    opts: ["y = 2x + 2", "y = (−1/2)x + 2", "y = (−2)x + 4", "y = (1/2)x − 2"],
    ans: 1,
    why: "4y = −2x + 8 → y = (−1/2)x + 2.",
    fig: null,
    meta: { si: "y = (−1/2)x + 2" },
  },
  {
    q: "Which standard form matches y = 3x − 6?",
    opts: ["3x − y = 6", "−3x + y = −6", "3x + y = −6", "x − 3y = 6"],
    ans: 0,
    why: "Move terms: 3x − y = 6. Check: A = 3 ≥ 0.",
    fig: null,
    meta: { std: "3x − y = 6" },
  },
  {
    q: "What is the slope of the line graphed?",
    opts: ["2", "−2", "1/2", "−1/2"],
    ans: 1,
    why: "Line through (0, 4) and (2, 0): slope = (0−4)/(2−0) = −2.",
    fig: {
      xr: [-6, 6],
      yr: [-6, 6],
      xs: 1,
      ys: 1,
      lines: [{ m: -2, b: 4 }],
      pts: [
        { x: 0, y: 4, l: "(0, 4)" },
        { x: 2, y: 0, l: "(2, 0)" },
      ],
    },
    meta: { slope: mk(-2, 1) },
  },
  {
    q: "The line 5x = 15 is:",
    opts: ["Vertical with x = 3", "Horizontal with y = 3", "Slope 5", "Slope −5"],
    ans: 0,
    why: "B = 0 form: x = 15/5 = 3, vertical.",
    fig: null,
    meta: { vertical: 3 },
  },
  {
    q: "The line 2y = 10 is:",
    opts: ["y = 5, slope 0", "x = 5, undefined slope", "y = 2, slope 10", "Slope 5"],
    ans: 0,
    why: "A = 0: horizontal y = 5.",
    fig: null,
    meta: { horizontal: 5 },
  },
  {
    q: "Which equation is the line through (0, 4) and (2, 0) in standard form (A ≥ 0)?",
    opts: ["2x + y = 4", "x + 2y = 8", "4x + 2y = 8", "2x − y = 4"],
    ans: 0,
    why: "Intercept form x/2 + y/4 = 1 → multiply by 4: 2x + y = 4.",
    fig: null,
    meta: { std: "2x + y = 4" },
  },
  {
    q: "A café sells $3 muffins and $2 cookies. Twelve items cost $31. Which system in standard form for counts m, c?",
    opts: ["m + c = 12 and 3m + 2c = 31", "3m + 2c = 12 and m + c = 31", "2m + 3c = 31", "3m + 2c = 31 only"],
    ans: 3,
    why: "Cost is 3m + 2c = 31. (You often pair it with m + c = 12, but the cost equation alone is standard form Ax + By = C.)",
    fig: null,
    meta: { costEq: true },
  },
  {
    q: "Solve −3x + 6y = 12 for y. What is the correct first step for slope-intercept?",
    opts: ["Subtract −3x", "Add 3x to both sides", "Divide by 6 only on y", "Divide by −3 only on x"],
    ans: 1,
    why: "Add 3x: 6y = 3x + 12, then divide all terms by 6.",
    fig: null,
    meta: {},
  },
  {
    q: "Which is equivalent to −2x + 4y = 8 with A positive?",
    opts: ["2x − 4y = −8", "2x − 4y = 8", "x − 2y = 4", "2x + 4y = −8"],
    ans: 0,
    why: "Multiply by −1: 2x − 4y = −8. Then gcd is 2 if you reduce to x − 2y = −4 — but 2x − 4y = −8 is the first positive-A equivalent listed.",
    fig: null,
    meta: { std: "2x − 4y = −8" },
  },
];

const PRAC = [
  {
    g: "Intercepts",
    q: "Find the x- and y-intercepts of 3x + 2y = 12.",
    steps: ["y = 0 → 3x = 12 → x = 4, (4, 0).", "x = 0 → 2y = 12 → y = 6, (0, 6)."],
    ans: "x-int (4, 0); y-int (0, 6)",
    fig: null,
    afig: null,
  },
  {
    g: "Intercepts",
    q: "Find intercepts of 5x − y = 10.",
    steps: ["x-int: y = 0 → 5x = 10 → (2, 0).", "y-int: x = 0 → −y = 10 → (0, −10)."],
    ans: "(2, 0) and (0, −10)",
    fig: null,
    afig: null,
  },
  {
    g: "Intercepts",
    q: "Graph 4x + 2y = 8 using intercepts only.",
    steps: ["x-int (2, 0), y-int (0, 4).", "Plot and connect."],
    ans: "Line through (2, 0) and (0, 4); same as 2x + y = 4",
    fig: null,
    afig: {
      xr: [-6, 6],
      yr: [-6, 6],
      xs: 1,
      ys: 1,
      lines: [{ m: -2, b: 4 }],
      pts: [
        { x: 2, y: 0, l: "(2, 0)" },
        { x: 0, y: 4, l: "(0, 4)" },
      ],
    },
  },
  {
    g: "Slope",
    q: "Find the slope of −x + 4y = 16.",
    steps: ["4y = x + 16 → y = (1/4)x + 4.", "Slope m = 1/4 = −A/B = −(−1)/4."],
    ans: "m = 1/4",
    fig: null,
    afig: null,
  },
  {
    g: "Slope",
    q: "Is the slope defined for 3x = −9? Explain.",
    steps: ["3x = −9 → x = −3 vertical line.", "Vertical lines have undefined slope."],
    ans: "Undefined (vertical)",
    fig: null,
    afig: null,
  },
  {
    g: "Converting",
    q: "Write 6x + 3y = 9 in slope-intercept form.",
    steps: ["3y = −6x + 9", "y = −2x + 3"],
    ans: "y = −2x + 3",
    fig: null,
    afig: null,
  },
  {
    g: "Converting",
    q: "Write y = (−3/4)x + 5 in standard form (A ≥ 0, integer coefficients).",
    steps: ["Multiply by 4: −3x + 4y = 20.", "Multiply by −1 for A positive: 3x − 4y = −20."],
    ans: "3x − 4y = −20 (also accept 3x − 4y = −20 reduced)",
    fig: null,
    afig: null,
  },
  {
    g: "Converting",
    q: "Convert −2x + 5y = 10 to slope-intercept.",
    steps: ["5y = 2x + 10", "y = (2/5)x + 2"],
    ans: "y = (2/5)x + 2",
    fig: null,
    afig: null,
  },
  {
    g: "From graphs",
    q: "The line crosses (0, −2) and (4, 0). Write standard form.",
    steps: ["y-int −2, x-int 4 → slope 1/2.", "y = (1/2)x − 2 → −x + 2y = −4 or x − 2y = 4."],
    ans: "x − 2y = 4 (or equivalent with A ≥ 0)",
    fig: {
      xr: [-6, 6],
      yr: [-6, 6],
      xs: 1,
      ys: 1,
      lines: [{ m: 0.5, b: -2 }],
      pts: [
        { x: 0, y: -2, l: "(0, −2)" },
        { x: 4, y: 0, l: "(4, 0)" },
      ],
    },
    afig: null,
  },
  {
    g: "Writing equations",
    q: "Write standard form for the line through (1, 2) and (3, 8).",
    steps: ["Slope (8−2)/(3−1) = 3.", "y − 2 = 3(x − 1) → y = 3x − 1 → −3x + y = −1 → 3x − y = 1."],
    ans: "3x − y = 1",
    fig: null,
    afig: null,
  },
  {
    g: "Writing equations",
    q: "Line through (−2, 5) with slope −1/2. Standard form.",
    steps: ["y − 5 = (−1/2)(x + 2).", "Clear fractions → x + 2y = 8 (after simplifying)."],
    ans: "x + 2y = 8",
    fig: null,
    afig: null,
  },
  {
    g: "Writing equations",
    q: "Horizontal line through (4, −3).",
    steps: ["A = 0 form: y = −3 → 0x + 1y = −3."],
    ans: "y = −3",
    fig: null,
    afig: null,
  },
  {
    g: "Word problems",
    q: "Quarters (25¢) and dimes (10¢): 20 coins worth $3.50. Equation for d quarters q and dimes d?",
    steps: ["25q + 10d = 350 (cents) or 5q + 2d = 70.", "Also q + d = 20."],
    ans: "5q + 2d = 70 (cents) or 0.25q + 0.10d = 3.50",
    fig: null,
    afig: null,
  },
  {
    g: "Word problems",
    q: "Movie tickets: $8 student and $12 adult. One group spent $76 on 8 tickets. Let s + a = 8 and find the cost equation.",
    steps: ["8s + 12a = 76.", "Divide by 4: 2s + 3a = 19."],
    ans: "8s + 12a = 76",
    fig: null,
    afig: null,
  },
  {
    g: "Checklist drills",
    q: "Is 4x + 6y = 10 in “nice” standard form? Fix it if needed.",
    steps: ["gcd(4,6,10) = 2.", "Divide: 2x + 3y = 5. A is already positive."],
    ans: "2x + 3y = 5",
    fig: null,
    afig: null,
  },
  {
    g: "Checklist drills",
    q: "Does 3x + 2y = 7 pass through (1, 2)?",
    steps: ["3(1) + 2(2) = 3 + 4 = 7 ✓"],
    ans: "Yes",
    fig: null,
    afig: null,
  },
];

/** Independent checks used by scripts/verify-standard-form.mjs */
function verifyQuizItem(item, index) {
  const o = item.opts[item.ans];
  const m = item.meta || {};
  if (m.xInt !== undefined && !o.includes("(" + sn(m.xInt) + ", 0)")) return "quiz " + index;
  if (m.yInt !== undefined && !o.includes(sn(m.yInt))) return "quiz " + index;
  if (m.slope && !o.includes(fstr(m.slope))) return "quiz " + index;
  if (m.si && o !== m.si) return "quiz " + index;
  if (m.std && o !== m.std) return "quiz " + index;
  if (m.costEq && item.ans !== 3) return "quiz " + index;
  if (m.vertical !== undefined && item.ans !== 0) return "quiz " + index;
  if (m.horizontal !== undefined && item.ans !== 0) return "quiz " + index;
  return null;
}

function verifyPracComputations() {
  const checks = [
    { A: 3, B: 2, C: 12, x: 4, y: 6 },
    { A: 5, B: -1, C: 10, x: 2, y: -10 },
    { A: -1, B: 4, C: 16, slope: 0.25 },
    { A: 3, B: -1, C: 1, pts: true },
  ];
  for (const c of checks) {
    if (c.x !== undefined) {
      const xi = c.C / c.A;
      const yi = c.C / c.B;
      if (Math.abs(xi - c.x) > 1e-6 || Math.abs(yi - c.y) > 1e-6) return "prac intercepts";
    }
    if (c.slope !== undefined) {
      const m = -c.A / c.B;
      if (Math.abs(m - c.slope) > 1e-6) return "prac slope";
    }
  }
  return null;
}

function runAllVerifications() {
  const errs = [];
  QUIZ.forEach((it, i) => {
    const e = verifyQuizItem(it, i);
    if (e) errs.push(e + " opts mismatch");
    const chosen = it.opts[it.ans];
    if (!chosen) errs.push("quiz " + i + " bad ans index");
  });
  for (let i = 0; i < 250; i++) {
    for (const g of GEN_KINDS) {
      const p = genProblem(g.k, i + 1000);
      if (!p.ans || !p.q || !p.steps?.length) errs.push("gen empty " + g.k + "@" + i);
      if (g.k === "toSI" && !p.ans.startsWith("y = ")) errs.push("gen toSI format " + i);
      if (g.k === "twoPts" || g.k === "pointSlope") {
        if (!p.ans.includes("=")) errs.push("gen std " + g.k);
      }
    }
  }
  const pr = verifyPracComputations();
  if (pr) errs.push(pr);
  const L = lineFromTwoPoints(1, 2, 3, 8);
  if (stdForm(L.A, L.B, L.C) !== "3x − y = 1") errs.push("twoPts sanity");
  const P = lineFromPointSlope(-2, 5, -1, 2);
  if (stdForm(P.A, P.B, P.C) !== "x + 2y = 8") errs.push("pointSlope sanity");
  return errs;
}

export {
  gcd,
  mk,
  fstr,
  pn,
  sn,
  linTerm,
  stdForm,
  eqStr,
  clipSeg,
  normalizeStd,
  analyzeStd,
  stdToSISteps,
  siToStdSteps,
  coverUpSteps,
  lineFromTwoPoints,
  lineFromPointSlope,
  genProblem,
  GEN_KINDS,
  QUIZ,
  PRAC,
  MISTAKES,
  runAllVerifications,
};