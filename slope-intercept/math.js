/* Math helpers, quiz/practice data, and problem generator — keep verbatim */
/* ---------- math helpers ---------- */
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; }
function mk(n, d) { const g = gcd(n, d) || 1; const s = d < 0 ? -1 : 1; return { n: (s * n) / g, d: (s * d) / g }; }
function fstr(f) { const body = f.d === 1 ? String(Math.abs(f.n)) : Math.abs(f.n) + "/" + f.d; return (f.n < 0 ? "−" : "") + body; }
function pn(n) { return n < 0 ? "(−" + Math.abs(n) + ")" : String(n); }
function sn(n) { return n < 0 ? "−" + Math.abs(n) : String(n); }
function eqStr(m, b) {
  let sp = "";
  if (m.n === 0) sp = "";
  else if (m.n === 1 && m.d === 1) sp = "x";
  else if (m.n === -1 && m.d === 1) sp = "−x";
  else if (m.d === 1) sp = fstr(m) + "x";
  else sp = "(" + fstr(m) + ")x";
  if (sp === "") return "y = " + fstr(b);
  if (b.n === 0) return "y = " + sp;
  return "y = " + sp + (b.n > 0 ? " + " + fstr(b) : " − " + fstr({ n: -b.n, d: b.d }));
}
function linTerm(c, v) { if (c === 1) return v; if (c === -1) return "−" + v; return sn(c) + v; }
function stdForm(A, B, C) {
  return linTerm(A, "x") + (B > 0 ? " + " + linTerm(B, "y") : " − " + linTerm(-B, "y")) + " = " + sn(C);
}
function clipSeg(x0, y0, x1, y1, xmin, xmax, ymin, ymax) {
  let t0 = 0, t1 = 1;
  const dx = x1 - x0, dy = y1 - y0;
  const p = [-dx, dx, -dy, dy];
  const q = [x0 - xmin, xmax - x0, y0 - ymin, ymax - y0];
  for (let i = 0; i < 4; i++) {
    const pi = p[i], qi = q[i];
    if (pi === 0) { if (qi < 0) return null; }
    else {
      const t = qi / pi;
      if (pi < 0) { if (t > t1) return null; if (t > t0) t0 = t; }
      else { if (t < t0) return null; if (t < t1) t1 = t; }
    }
  }
  return [x0 + t0 * dx, y0 + t0 * dy, x0 + t1 * dx, y0 + t1 * dy];
}
function fitTriangle(rise, run, b, lim) {
  const order = [0, -1, 1, -2, 2, -3, 3, -4, 4];
  for (const k of order) {
    const x0 = k * run, y0 = b + k * rise;
    const x1 = x0 + run, y1 = y0 + rise;
    if (Math.abs(x0) <= lim && Math.abs(x1) <= lim && Math.abs(y0) <= lim && Math.abs(y1) <= lim) return { x0, y0 };
  }
  return null;
}

/* ---------- generator ---------- */
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function genProblem(kind, seed) {
  const r = rng(seed);
  const ri = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = (a) => a[ri(0, a.length - 1)];
  const nz = (lo, hi) => { let v = 0; while (v === 0) v = ri(lo, hi); return v; };
  const randSlope = () => { while (true) { const q = pick([1, 1, 2, 3, 4]); const p = nz(-5, 5); if (gcd(p, q) === 1) return { n: p, d: q }; } };
  if (kind === "slope") {
    const x1 = ri(-8, 8), y1 = ri(-8, 8);
    const t = r();
    let x2 = x1, y2 = y1;
    if (t < 0.12) { y2 = y1 + nz(-6, 6); }
    else if (t < 0.24) { x2 = x1 + nz(-6, 6); }
    else { x2 = x1 + nz(-6, 6); y2 = ri(-8, 8); }
    const rise = y2 - y1, run = x2 - x1;
    const steps = ["Rise = y₂ − y₁ = " + sn(y2) + " − " + pn(y1) + " = " + sn(rise) + ".", "Run = x₂ − x₁ = " + sn(x2) + " − " + pn(x1) + " = " + sn(run) + "."];
    let ans = "";
    if (run === 0) { steps.push("The run is 0, so the line is vertical and the slope is undefined."); ans = "undefined"; }
    else if (rise === 0) { steps.push("The rise is 0, so the line is flat and the slope is 0."); ans = "0"; }
    else { const m = mk(rise, run); steps.push("Slope = " + sn(rise) + "/" + pn(run) + " = " + fstr(m) + (Math.abs(m.n) !== Math.abs(rise) ? " after simplifying" : "") + "."); ans = fstr(m); }
    return { q: "Find the slope of the line through (" + sn(x1) + ", " + sn(y1) + ") and (" + sn(x2) + ", " + sn(y2) + ").", steps, ans: "m = " + ans };
  }
  if (kind === "twoPts") {
    const m = randSlope(); const b = nz(-6, 6);
    const x1 = m.d * ri(-2, 2); const x2 = x1 + m.d * pick([1, 2]);
    const f = (x) => (m.n * x) / m.d + b;
    const y1 = f(x1), y2 = f(x2);
    const rise = y2 - y1, run = x2 - x1;
    const mx1 = (m.n * x1) / m.d;
    const steps = [
      "Slope = (y₂ − y₁)/(x₂ − x₁) = (" + sn(y2) + " − " + pn(y1) + ")/(" + sn(x2) + " − " + pn(x1) + ") = " + sn(rise) + "/" + pn(run) + " = " + fstr(m) + ".",
      "Plug in (" + sn(x1) + ", " + sn(y1) + "): " + sn(y1) + " = (" + fstr(m) + ")(" + sn(x1) + ") + b, so " + sn(y1) + " = " + sn(mx1) + " + b.",
      "Solve: b = " + sn(y1) + " − " + pn(mx1) + " = " + sn(b) + ".",
      "Equation: " + eqStr(m, { n: b, d: 1 }),
    ];
    return { q: "Write the equation of the line through (" + sn(x1) + ", " + sn(y1) + ") and (" + sn(x2) + ", " + sn(y2) + ").", steps, ans: eqStr(m, { n: b, d: 1 }) };
  }
  if (kind === "graph") {
    let m = randSlope(); while (Math.abs(m.n) > 3 || m.d > 3) m = randSlope();
    const b = ri(-4, 4);
    const y3 = b + m.n; const x3 = m.d;
    const fig = { xr: [-8, 8], yr: [-8, 8], xs: 1, ys: 1, lines: [{ m: m.n / m.d, b }], pts: [{ x: 0, y: b, l: "(0, " + sn(b) + ")" }, { x: x3, y: y3, l: "(" + x3 + ", " + sn(y3) + ")" }] };
    const dir = m.n < 0 ? "down " + Math.abs(m.n) : "up " + m.n;
    return { q: "Write the equation of the line in the graph.", fig,
      steps: ["The line crosses the y-axis at (0, " + sn(b) + "), so b = " + sn(b) + ".", "From (0, " + sn(b) + ") go " + dir + " and right " + m.d + " to reach (" + x3 + ", " + sn(y3) + "). Slope = " + sn(m.n) + "/" + m.d + " = " + fstr(m) + ".", "Equation: " + eqStr(m, { n: b, d: 1 })],
      ans: eqStr(m, { n: b, d: 1 }) };
  }
  if (kind === "rearrange") {
    const B = pick([2, 3, 4, 5, -2, -3, -4]); const A = nz(-8, 8); const bb = nz(-7, 7); const C = bb * B;
    const m = mk(-A, B); const b = mk(C, B);
    const steps = [
      (A > 0 ? "Subtract " : "Add ") + linTerm(Math.abs(A), "x") + (A > 0 ? " from" : " to") + " both sides: " + linTerm(B, "y") + " = " + linTerm(-A, "x") + (C >= 0 ? " + " + C : " − " + -C) + ".",
      "Divide every term by " + sn(B) + ", both the x-term and the number" + (B < 0 ? " (dividing by a negative flips every sign)" : "") + ": y = " + eqStr(m, b).slice(4) + ".",
      "Slope = " + fstr(m) + ", y-intercept = " + fstr(b) + ".",
    ];
    return { q: "Rearrange " + stdForm(A, B, C) + " into slope-intercept form (y = mx + b).", steps, ans: eqStr(m, b) };
  }
  if (kind === "word") {
    const s = ri(2, 9) * 5, rate = ri(2, 9);
    const x = ri(3, 8);
    const T = [
      { text: "A savings account starts with $" + s + " and you add $" + rate + " every week.", start: s, rt: rate, up: true, u: "weeks", v: "dollars in the account", xs: "w" },
      { text: "A pool holds " + s * 10 + " gallons and drains " + rate + " gallons every minute.", start: s * 10, rt: rate, up: false, u: "minutes", v: "gallons left", xs: "t" },
      { text: "A taxi charges a $" + s / 5 + " pickup fee plus $" + rate + " for every mile.", start: s / 5, rt: rate, up: true, u: "miles", v: "total cost in dollars", xs: "m" },
      { text: "A hiker is " + s * 2 + " miles from camp and walks toward it at 2 miles per hour.", start: s * 2, rt: 2, up: false, u: "hours", v: "miles from camp", xs: "h" },
    ];
    const c = pick(T);
    const m = c.up ? c.rt : -c.rt;
    const val = m * x + c.start;
    const lead = m === -1 ? "−" : m === 1 ? "" : sn(m);
    return {
      q: c.text + " Write an equation for the " + c.v + " (y) after " + c.xs + " " + c.u + ", then find y when " + c.xs + " = " + x + ".",
      steps: ["The starting amount is b = " + c.start + ".", "The change per " + c.u.replace(/s$/, "") + " is the slope: " + sn(m) + (c.up ? " (it grows)." : " (it shrinks, so it is negative)."), "Equation: y = " + lead + c.xs + " + " + c.start, "When " + c.xs + " = " + x + ": y = " + sn(m) + "(" + x + ") + " + c.start + " = " + sn(m * x) + " + " + c.start + " = " + val + "."],
      ans: "y = " + lead + c.xs + " + " + c.start + "; y = " + val,
    };
  }
  const m = randSlope(); const b = nz(-9, 9);
  const eq = eqStr(m, { n: b, d: 1 });
  return { q: "What are the slope and the y-intercept of " + eq + "?", steps: ["In y = mx + b, m is the number multiplied by x. Here m = " + fstr(m) + ".", "b is the number added or subtracted at the end. Here b = " + sn(b) + ", so the line crosses the y-axis at (0, " + sn(b) + ")."], ans: "slope " + fstr(m) + ", y-intercept (0, " + sn(b) + ")" };
}
const GEN_KINDS = [
  { k: "slope", label: "Slope from 2 points" },
  { k: "twoPts", label: "Equation from 2 points" },
  { k: "graph", label: "Equation from a graph" },
  { k: "rearrange", label: "Rearrange to y = mx + b" },
  { k: "word", label: "Word problem" },
  { k: "identify", label: "Read m and b" },
];

/* ---------- quiz and practice data (answers computed and checked in Python) ---------- */
const QUIZ = [{"q":"What is the slope of the line shown on the graph?","opts":["−1/2","−2","2","1/2"],"ans":0,"why":"From (−2, 3) to (2, 1) you go down 2 and right 4. Rise over run = −2/4 = −1/2. Down means negative, and rise goes on top.","fig":{"xr":[-6,6],"yr":[-6,6],"xs":1,"ys":1,"lines":[{"m":-0.5,"b":2}],"pts":[{"x":-2,"y":3,"l":"(−2, 3)"},{"x":2,"y":1,"l":"(2, 1)"}]},"table":null},{"q":"What is the y-intercept of this line?","opts":["1/2","3","−3","6"],"ans":2,"why":"The y-intercept is where the line crosses the y-axis. It crosses at (0, −3), so b = −3. The point (6, 0) is the x-intercept, a different thing.","fig":{"xr":[-6,6],"yr":[-6,6],"xs":1,"ys":1,"lines":[{"m":0.5,"b":-3}],"pts":[]},"table":null},{"q":"What is the slope of the line through (−3, 4) and (1, −4)?","opts":["2","−1/2","1/2","−2"],"ans":3,"why":"Rise = −4 − 4 = −8. Run = 1 − (−3) = 4. Slope = −8/4 = −2. Subtract in the same order on top and bottom.","fig":null,"table":null},{"q":"Which equation matches this table?","opts":["y = (3/2)x + 5","y = (−3/2)x + 5","y = (−2/3)x + 5","y = −3x + 5"],"ans":1,"why":"y drops 3 each time x goes up 2, so slope = −3/2 (not −3: divide by the change in x). At x = 0, y = 5, so b = 5.","fig":null,"table":{"x":[0,2,4,6],"y":[5,2,-1,-4]}},{"q":"What is the slope of the vertical line x = 4 shown on the graph?","opts":["Undefined","4","0","1/4"],"ans":0,"why":"Two points on x = 4 have the same x, so run = 0. Dividing by 0 is undefined. (A flat, horizontal line is the one with slope 0.)","fig":{"xr":[-6,6],"yr":[-6,6],"xs":1,"ys":1,"lines":[{"v":4}],"pts":[{"x":4,"y":-2,"l":"(4, −2)"},{"x":4,"y":3,"l":"(4, 3)"}]},"table":null},{"q":"A line has slope 2 and passes through (3, 1). Which equation is it?","opts":["y = 2x + 7","y = 2x − 5","y = 2x + 1","y = 2x + 5"],"ans":1,"why":"Plug in the point: 1 = 2(3) + b, so 1 = 6 + b and b = −5. The point's y-value (1) is not automatically b.","fig":null,"table":null},{"q":"Which equation passes through (−2, 5) and (4, −1)?","opts":["y = −x + 5","y = x + 3","y = −x + 3","y = −x − 3"],"ans":2,"why":"Slope = (−1 − 5)/(4 − (−2)) = −6/6 = −1. Then 5 = −1(−2) + b gives 5 = 2 + b, so b = 3. Check (4, −1): −4 + 3 = −1. ✓","fig":null,"table":null},{"q":"A gym charges a $25 sign-up fee plus $15 per month. Which equation gives the total cost y after x months?","opts":["y = 40x","y = 15x − 25","y = 15x + 25","y = 25x + 15"],"ans":2,"why":"The $15 repeats every month, so it is the rate (slope) next to x. The $25 is paid once at the start, so it is b.","fig":null,"table":null},{"q":"A candle's height in inches after t hours is h = −0.5t + 12. What does the −0.5 mean?","opts":["The candle gets 0.5 inch shorter every hour","The candle burns for 0.5 hours","The candle starts 0.5 inch tall","The candle starts 12 inches below zero"],"ans":0,"why":"The number multiplied by t is the rate of change. Negative means the height goes down, 0.5 inch each hour. The 12 is the starting height.","fig":null,"table":null},{"q":"Solve 2x + 3y = 6 for y.","opts":["y = (−2/3)x + 6","y = −2x + 2","y = (2/3)x + 2","y = (−2/3)x + 2"],"ans":3,"why":"Subtract 2x: 3y = −2x + 6. Now divide every term by 3: y = (−2/3)x + 2. The 6 gets divided too, and the −2x does too.","fig":null,"table":null},{"q":"Where does 3x + 2y = 12 cross the y-axis?","opts":["(0, 4)","(4, 0)","(0, 12)","(0, 6)"],"ans":3,"why":"On the y-axis x = 0, so 2y = 12 and y = 6. The point (4, 0) is where it crosses the x-axis (set y = 0).","fig":null,"table":null},{"q":"On this graph each square is 1 unit across but 2 units up. Which equation matches the line?","opts":["y = (3/2)x − 2","y = 3x − 2","y = 3x − 4","y = (3/2)x − 4"],"ans":2,"why":"Read the axis numbers, not the squares. The line crosses the y-axis at −4 and passes through (2, 2): up 6, right 2, so slope = 6/2 = 3.","fig":{"xr":[-4,4],"yr":[-8,8],"xs":1,"ys":2,"lines":[{"m":3,"b":-4}],"pts":[{"x":0,"y":-4,"l":"(0, −4)"},{"x":2,"y":2,"l":"(2, 2)"}]},"table":null}];

const PRAC = [{"g":"Slope","q":"Find the slope of the line through (2, −1) and (6, 5).","steps":["Rise = 5 − (−1) = 6.","Run = 6 − 2 = 4.","Slope = 6/4 = 3/2."],"ans":"m = 3/2","fig":null,"table":null,"afig":null},{"g":"Slope","q":"Find the slope of the line through (−5, 2) and (1, −6).","steps":["Rise = −6 − 2 = −8.","Run = 1 − (−5) = 6.","Slope = −8/6 = −4/3 after dividing top and bottom by 2.","It is negative because the line goes down as you move right."],"ans":"m = −4/3","fig":null,"table":null,"afig":null},{"g":"Slope","q":"(a) Slope of the line through (3, −2) and (3, 7)?  (b) Slope of the line through (−4, 5) and (6, 5)?","steps":["(a) Both x-values are 3, so run = 3 − 3 = 0. Rise is 9, and 9/0 is undefined. It is a vertical line.","(b) Both y-values are 5, so rise = 0. Run = 6 − (−4) = 10. 0/10 = 0. It is a flat, horizontal line."],"ans":"(a) undefined  (b) 0","fig":null,"table":null,"afig":null},{"g":"Slope","q":"Find the slope from the table.","steps":["Pick two rows: (1, 4) and (3, 10).","Change in y = 10 − 4 = 6. Change in x = 3 − 1 = 2.","Slope = 6/2 = 3.","Check another pair: (5, 16) to (7, 22) is 6/2 = 3 too, so the slope is constant."],"ans":"m = 3","fig":null,"table":{"x":[1,3,5,7],"y":[4,10,16,22]},"afig":null},{"g":"Equations from graphs and tables","q":"Write the equation of the line in the graph.","steps":["The line crosses the y-axis at (0, −2), so b = −2.","From (0, −2) go up 4 and right 3 to reach (3, 2). Slope = 4/3.","Equation: y = (4/3)x − 2"],"ans":"y = (4/3)x − 2","fig":{"xr":[-6,6],"yr":[-6,6],"xs":1,"ys":1,"lines":[{"m":4/3,"b":-2}],"pts":[{"x":0,"y":-2,"l":"(0, −2)"},{"x":3,"y":2,"l":"(3, 2)"}]},"table":null,"afig":null},{"g":"Equations from graphs and tables","q":"Write the equation of the line in the graph.","steps":["The line crosses the y-axis at (0, 4), so b = 4.","From (0, 4) it goes down 2 and right 3 to (3, 2). Slope = −2/3 (down is negative).","Equation: y = (−2/3)x + 4"],"ans":"y = (−2/3)x + 4","fig":{"xr":[-6,6],"yr":[-6,6],"xs":1,"ys":1,"lines":[{"m":-2/3,"b":4}],"pts":[{"x":0,"y":4,"l":"(0, 4)"},{"x":3,"y":2,"l":"(3, 2)"}]},"table":null,"afig":null},{"g":"Equations from graphs and tables","q":"Write the equation for the table. (Hint: x = 0 is not in it.)","steps":["Slope: y goes up 2 each time x goes up 1, so m = 2.","Plug in (1, 1): 1 = 2(1) + b, so b = −1.","Equation: y = 2x − 1. Check (4, 7): 2(4) − 1 = 7 ✓"],"ans":"y = 2x − 1","fig":null,"table":{"x":[1,2,3,4],"y":[1,3,5,7]},"afig":null},{"g":"Writing equations","q":"Write the equation of the line with slope −3 that passes through (2, −1).","steps":["Start with y = mx + b and put in m = −3: y = −3x + b.","Plug in (2, −1): −1 = −3(2) + b, so −1 = −6 + b.","Add 6 to both sides: b = 5.","Equation: y = −3x + 5"],"ans":"y = −3x + 5","fig":null,"table":null,"afig":null},{"g":"Writing equations","q":"Write the equation of the line through (−1, 7) and (3, −1).","steps":["Slope = (−1 − 7)/(3 − (−1)) = −8/4 = −2.","Plug in (−1, 7): 7 = −2(−1) + b, so 7 = 2 + b and b = 5.","Equation: y = −2x + 5. Check (3, −1): −6 + 5 = −1 ✓"],"ans":"y = −2x + 5","fig":null,"table":null,"afig":null},{"g":"Writing equations","q":"A plant is 4 cm tall and grows 1.5 cm every week. Write an equation for its height h after w weeks, then find the height after 6 weeks.","steps":["Starting value 4 is b. Growth of 1.5 cm per week is the slope.","h = 1.5w + 4","After 6 weeks: h = 1.5(6) + 4 = 9 + 4 = 13."],"ans":"h = 1.5w + 4; 13 cm after 6 weeks","fig":null,"table":null,"afig":null},{"g":"Writing equations","q":"A phone starts at 100% battery and drains 8% every hour. Write an equation for the battery level y after x hours. After how many hours is it at 0%?","steps":["Start is 100 (b). It drains 8 per hour, so the slope is −8.","y = −8x + 100","Set y = 0: 0 = −8x + 100, so 8x = 100 and x = 12.5 hours."],"ans":"y = −8x + 100; 12.5 hours","fig":null,"table":null,"afig":null},{"g":"Graphing and rearranging","q":"Graph y = (−3/4)x + 2. Name two points you would plot besides the y-intercept.","steps":["Start at the y-intercept (0, 2).","Slope −3/4: down 3, right 4 gives (4, −1).","Going the other way, up 3 and left 4 gives (−4, 5).","Draw the line through all three points."],"ans":"Points: (0, 2), (4, −1), (−4, 5)","fig":null,"table":null,"afig":{"xr":[-6,6],"yr":[-6,6],"xs":1,"ys":1,"lines":[{"m":-0.75,"b":2}],"pts":[{"x":0,"y":2,"l":"(0, 2)"},{"x":4,"y":-1,"l":"(4, −1)"},{"x":-4,"y":5,"l":"(−4, 5)"}]}},{"g":"Graphing and rearranging","q":"Rearrange 6x + 2y = 10 into slope-intercept form.","steps":["Subtract 6x from both sides: 2y = −6x + 10.","Divide every term by 2: y = −3x + 5.","Slope −3, y-intercept 5."],"ans":"y = −3x + 5","fig":null,"table":null,"afig":null},{"g":"Graphing and rearranging","q":"Rearrange x − 4y = 8 into slope-intercept form. Be careful with the signs!","steps":["Subtract x: −4y = −x + 8.","Divide every term by −4: y = (−x)/(−4) + 8/(−4).","y = (1/4)x − 2."],"ans":"y = (1/4)x − 2","fig":null,"table":null,"afig":null},{"g":"Graphing and rearranging","q":"For 5x + 4y = 20, find the slope, the y-intercept and the x-intercept.","steps":["Solve for y: 4y = −5x + 20, so y = (−5/4)x + 5.","Slope = −5/4. y-intercept: (0, 5).","x-intercept: set y = 0, so 5x = 20 and x = 4, giving (4, 0)."],"ans":"m = −5/4; y-int (0, 5); x-int (4, 0)","fig":null,"table":null,"afig":null},{"g":"Bonus: parallel and perpendicular (only if your class covered it)","q":"(a) Write a line parallel to y = −2x + 1 that passes through (3, 0).  (b) What slope is perpendicular to y = 3x − 4?","steps":["(a) Parallel lines have the same slope, so m = −2. Plug in (3, 0): 0 = −2(3) + b, so b = 6. y = −2x + 6.","(b) Perpendicular slopes are opposite reciprocals: flip 3 (as 3/1) to 1/3 and change the sign, giving −1/3. Check: 3 × (−1/3) = −1."],"ans":"(a) y = −2x + 6  (b) −1/3","fig":null,"table":null,"afig":null}];

const MISTAKES = [
  { title: "Flipping rise and run", detail: "Rise (up or down) is on top, run (right) is on the bottom. From (0, 1) to (3, 3) you go up 2 and right 3, so the slope is 2/3, not 3/2." },
  { title: "Sign errors with negative slopes", detail: "Going down is a negative rise. For (1, 5) and (3, 1): (1 − 5)/(3 − 1) = −4/2 = −2. Subtract in the same order on top and bottom. (1 − 5)/(1 − 3) would give +2, which is wrong." },
  { title: "Forgetting to divide every term", detail: "In 2x + 3y = 6 you get 3y = −2x + 6. Dividing by 3 must hit both terms: y = (−2/3)x + 2, not y = −2x + 2." },
  { title: "Mixing up the x- and y-intercepts", detail: "The y-intercept is where x = 0, the point (0, b). The x-intercept is where y = 0. For y = 2x − 6, the y-intercept is −6 but the x-intercept is 3." },
  { title: "Counting squares instead of units", detail: "Read the numbers on the axes. If each square is 2 units up, then 3 squares up is a rise of 6." },
  { title: "Losing the sign of b", detail: "In y = 3x − 4, b is −4 (the minus belongs to the 4). The line crosses the y-axis below zero." },
];


export {
  gcd, mk, fstr, pn, sn, eqStr, linTerm, stdForm, clipSeg, fitTriangle,
  rng, genProblem, GEN_KINDS,
  QUIZ, PRAC, MISTAKES,
};
