import { h, render, Fragment } from "https://esm.sh/preact@10.19.3";
import { useState } from "https://esm.sh/preact@10.19.3/hooks";
import {
  mk, fstr, pn, sn, eqStr, fitTriangle,
  genProblem, GEN_KINDS, QUIZ, PRAC, MISTAKES,
} from "./math.js";
import { Plane, figPlane, tableBox } from "./plane.js";

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function Stepper({ label, value, onMinus, onPlus }) {
  return h(
    "div",
    { class: "stepper" },
    h("div", { class: "stepper-label" }, label),
    h("button", { type: "button", class: "btn", onClick: onMinus, "aria-label": "Decrease " + label }, "−"),
    h("div", { class: "stepper-value" }, value),
    h("button", { type: "button", class: "btn", onClick: onPlus, "aria-label": "Increase " + label }, "+")
  );
}

function Steps({ steps }) {
  return h(
    "div",
    { class: "steps-block" },
    steps.map((s, i) =>
      h(
        "div",
        { key: i, style: { marginBottom: "0.65rem" } },
        h("div", { class: "step-title" }, s.title),
        s.detail ? h("div", { class: "step-detail" }, s.detail) : null
      )
    )
  );
}

function FracEq() {
  return h(
    "div",
    { class: "equation-block" },
    "m = ",
    h("span", { class: "frac" }, h("span", { class: "frac-num" }, "rise"), h("span", { class: "frac-den" }, "run")),
    " = ",
    h("span", { class: "frac" }, h("span", { class: "frac-num" }, "y₂ − y₁"), h("span", { class: "frac-den" }, "x₂ − x₁"))
  );
}

function App() {
  const [rise, setRise] = useState(2);
  const [run, setRun] = useState(3);
  const [b, setB] = useState(1);
  const [showTri, setShowTri] = useState(true);
  const [clicks, setClicks] = useState([]);
  const [qAns, setQAns] = useState({});
  const [pOpen, setPOpen] = useState({});
  const [gKind, setGKind] = useState("slope");
  const [gSeed, setGSeed] = useState(2024);
  const [gOpen, setGOpen] = useState(false);

  const m = mk(rise, run);
  const tri = showTri ? fitTriangle(rise, run, b, 10) : null;
  const segs = [];
  const labs = [];
  if (tri) {
    const x1 = tri.x0 + run;
    const y1 = tri.y0 + rise;
    segs.push({ x0: tri.x0, y0: tri.y0, x1, y1: tri.y0 });
    labs.push({ x: (tri.x0 + x1) / 2, y: tri.y0, t: "run " + run, dy: rise >= 0 ? 17 : -9 });
    if (rise !== 0) {
      segs.push({ x0: x1, y0: tri.y0, x1, y1 });
      labs.push({
        x: x1,
        y: (tri.y0 + y1) / 2,
        t: "rise " + sn(rise),
        anchor: x1 > 6 ? "end" : "start",
        dx: x1 > 6 ? -9 : 9,
        dy: 4,
      });
    }
  }
  const rawFrac = sn(rise) + "/" + run;
  const slopeText = "rise ÷ run = " + rawFrac + (fstr(m) !== rawFrac ? " = " + fstr(m) : "");
  const dirText =
    rise > 0
      ? "Positive slope: the line climbs as you go right."
      : rise < 0
        ? "Negative slope: the line falls as you go right."
        : "Zero slope: the line is flat.";
  const moveText =
    rise === 0
      ? "From any point on the line, go right " + run + " and stay at the same height."
      : "From any point on the line, go " +
        (rise < 0 ? "down " : "up ") +
        Math.abs(rise) +
        ", then right " +
        run +
        ", and you land on the line again.";

  const p1 = clicks[0];
  const p2 = clicks[1];
  const clickLines = [];
  const clickSegs = [];
  const clickLabs = [];
  const clickPts = clicks.map((c, i) => ({
    x: c.x,
    y: c.y,
    l: "P" + (i + 1) + " (" + sn(c.x) + ", " + sn(c.y) + ")",
    tone: 1,
  }));
  let slopeSteps = [];
  if (p1 && p2) {
    const rs = p2.y - p1.y;
    const rn = p2.x - p1.x;
    if (rn === 0) {
      clickLines.push({ v: p1.x, tone: 0 });
    } else {
      const mm = mk(rs, rn);
      const bb = mk(p1.y * mm.d - mm.n * p1.x, mm.d);
      clickLines.push({ m: rs / rn, b: bb.n / bb.d, tone: 0 });
      clickSegs.push({ x0: p1.x, y0: p1.y, x1: p2.x, y1: p1.y });
      if (rs !== 0) clickSegs.push({ x0: p2.x, y0: p1.y, x1: p2.x, y1: p2.y });
      clickLabs.push({ x: (p1.x + p2.x) / 2, y: p1.y, t: "run " + sn(rn), dy: rs > 0 ? 17 : -9 });
      if (rs !== 0) {
        clickLabs.push({
          x: p2.x,
          y: (p1.y + p2.y) / 2,
          t: "rise " + sn(rs),
          anchor: p2.x > 4 ? "end" : "start",
          dx: p2.x > 4 ? -9 : 9,
          dy: 4,
        });
      }
    }
    slopeSteps = [
      { title: "Name the points", detail: "P1 = (" + sn(p1.x) + ", " + sn(p1.y) + ") and P2 = (" + sn(p2.x) + ", " + sn(p2.y) + ")." },
      { title: "Rise (change in y)", detail: "y₂ − y₁ = " + sn(p2.y) + " − " + pn(p1.y) + " = " + sn(rs) },
      { title: "Run (change in x)", detail: "x₂ − x₁ = " + sn(p2.x) + " − " + pn(p1.x) + " = " + sn(rn) },
    ];
    if (rn === 0) {
      slopeSteps.push({
        title: "Slope",
        detail:
          "The run is 0, so the slope is undefined. This is a vertical line with equation x = " +
          sn(p1.x) +
          ". It has no y = mx + b form.",
      });
    } else if (rs === 0) {
      slopeSteps.push({ title: "Slope", detail: "The rise is 0, so the slope is 0. This is a flat line: y = " + sn(p1.y) + "." });
      clickLines.length = 0;
      clickLines.push({ m: 0, b: p1.y, tone: 0 });
    } else {
      const mm = mk(rs, rn);
      const bb = mk(p1.y * mm.d - mm.n * p1.x, mm.d);
      slopeSteps.push({ title: "Slope = rise ÷ run", detail: sn(rs) + "/" + pn(rn) + " = " + fstr(mm) });
      slopeSteps.push({
        title: "Find b with P1",
        detail: "b = y₁ − m·x₁ = " + sn(p1.y) + " − (" + fstr(mm) + ")(" + sn(p1.x) + ") = " + fstr(bb),
      });
      slopeSteps.push({ title: "Equation", detail: eqStr(mm, bb) });
    }
  }

  const onGridClick = (x, y) => {
    if (clicks.length >= 2) setClicks([{ x, y }]);
    else if (clicks.length === 1 && clicks[0].x === x && clicks[0].y === y) return;
    else setClicks([...clicks, { x, y }]);
  };

  const answered = Object.keys(qAns).length;
  let correct = 0;
  QUIZ.forEach((it, i) => {
    if (qAns[i] === it.ans) correct++;
  });
  const quizDone = answered === QUIZ.length;
  const quizMsg = !quizDone
    ? "Score: " + correct + " correct out of " + answered + " answered (" + QUIZ.length + " questions in all)."
    : correct >= 11
      ? "Final score: " + correct + " of " + QUIZ.length + ". That is A-level work. Press Reset and try again to lock it in."
      : "Final score: " + correct + " of " + QUIZ.length + ". Good effort. Look back at the questions you missed, read the common mistakes, then press Reset and go again.";

  const gen = genProblem(gKind, gSeed);
  const groups = [];
  PRAC.forEach((p) => {
    if (groups.indexOf(p.g) < 0) groups.push(p.g);
  });

  const tocItems = [
    { label: "Explore a line", id: "explorer" },
    { label: "Slope from two points", id: "two-points" },
    { label: "Four kinds of slope", id: "slope-kinds" },
    { label: "Common mistakes", id: "mistakes" },
    { label: "Quiz", id: "quiz" },
    { label: "Practice problems", id: "practice" },
    { label: "Endless practice", id: "generator" },
  ];

  return h(
    Fragment,
    null,
    h(
      "aside",
      { class: "callout" },
      h("strong", null, "Study tip"),
      "A good plan: explore the graphs first, take the quiz, then practice a little each day until the steps feel automatic."
    ),
    h(
      "nav",
      { class: "toc", "aria-label": "On this page" },
      h("h2", null, "On this page"),
      h(
        "ul",
        null,
        tocItems.map((it) => h("li", { key: it.id }, h("a", { href: "#" + it.id }, it.label)))
      )
    ),
    h(
      "section",
      { id: "explorer", class: "section" },
      h("h2", null, "Explore a line: y = mx + b"),
      h(
        "div",
        { class: "flex-row" },
        h(
          "div",
          { class: "flex-graph" },
          h(Plane, {
            xr: [-10, 10],
            yr: [-10, 10],
            xs: 1,
            ys: 1,
            xl: 2,
            yl: 2,
            cell: 20,
            maxWidth: 560,
            label: "Graph of " + eqStr(m, mk(b, 1)),
            lines: [{ m: rise / run, b, tone: 0 }],
            pts: [{ x: 0, y: b, l: "(0, " + sn(b) + ")", tone: 1 }],
            segs,
            labs,
          })
        ),
        h(
          "div",
          { class: "flex-controls" },
          h("div", { class: "eq-heading" }, eqStr(m, mk(b, 1))),
          h(Stepper, {
            label: "Rise (up or down)",
            value: sn(rise),
            onMinus: () => setRise(clamp(rise - 1, -8, 8)),
            onPlus: () => setRise(clamp(rise + 1, -8, 8)),
          }),
          h(Stepper, {
            label: "Run (to the right)",
            value: String(run),
            onMinus: () => setRun(clamp(run - 1, 1, 6)),
            onPlus: () => setRun(clamp(run + 1, 1, 6)),
          }),
          h(Stepper, {
            label: "y-intercept b",
            value: sn(b),
            onMinus: () => setB(clamp(b - 1, -8, 8)),
            onPlus: () => setB(clamp(b + 1, -8, 8)),
          }),
          h(
            "div",
            { class: "btn-row" },
            h("button", { type: "button", class: "btn", onClick: () => { setRise(0); setRun(1); } }, "Flat"),
            h("button", { type: "button", class: "btn", onClick: () => { setRise(2); setRun(1); } }, "Uphill"),
            h("button", { type: "button", class: "btn", onClick: () => { setRise(-3); setRun(2); } }, "Downhill"),
            h("button", { type: "button", class: "btn", onClick: () => setShowTri(!showTri) }, showTri ? "Hide triangle" : "Show triangle"),
            h("button", {
              type: "button",
              class: "btn",
              onClick: () => { setRise(2); setRun(3); setB(1); setShowTri(true); },
            }, "Reset")
          ),
          h(
            "dl",
            { class: "props" },
            h(Fragment, null, h("dt", null, "Slope m"), h("dd", null, slopeText)),
            h(Fragment, null, h("dt", null, "y-intercept b"), h("dd", null, sn(b) + ", the point (0, " + sn(b) + ")"))
          ),
          h("p", null, dirText + " " + moveText),
          h(
            "ul",
            { class: "bullets" },
            h("li", null, "b is where the line crosses the y-axis (where x = 0)."),
            h("li", null, "Slope is rise over run: up or down first, then right."),
            h("li", null, "Down is negative. A negative rise gives a negative slope.")
          )
        )
      )
    ),
    h(
      "section",
      { id: "two-points", class: "section" },
      h("h2", null, "Slope from two points: click the grid"),
      h("p", null, "Click any two dots on the grid. A third click starts over. The steps below show exactly how to find the slope and the equation."),
      h(
        "div",
        { class: "flex-row" },
        h(
          "div",
          { class: "flex-graph" },
          h(Plane, {
            xr: [-8, 8],
            yr: [-8, 8],
            xs: 1,
            ys: 1,
            xl: 2,
            yl: 2,
            cell: 24,
            maxWidth: 520,
            label: "Clickable grid for choosing two points",
            lines: clickLines,
            segs: clickSegs,
            pts: clickPts,
            labs: clickLabs,
            onHit: onGridClick,
          })
        ),
        h(
          "div",
          { class: "flex-controls" },
          p1 && p2
            ? h(Steps, { steps: slopeSteps })
            : p1
              ? h("p", null, "Point 1 is (" + sn(p1.x) + ", " + sn(p1.y) + "). Now click a second point.")
              : h("p", null, "Click a first point on the grid to begin."),
          h("div", { class: "btn-row" }, h("button", { type: "button", class: "btn", onClick: () => setClicks([]) }, "Clear points"))
        )
      )
    ),
    h(
      "section",
      { id: "slope-kinds", class: "section" },
      h("h2", null, "Four kinds of slope"),
      h(
        "div",
        { class: "grid-4" },
        h("div", null, h("div", { class: "slope-kind-title" }, "Positive"), h("div", { class: "slope-kind-desc" }, "Climbs going right. Example: y = 2x − 1"), h(Plane, { xr: [-4, 4], yr: [-4, 4], xs: 1, ys: 1, cell: 22, maxWidth: 260, label: "Line with positive slope", lines: [{ m: 2, b: -1, tone: 0 }] })),
        h("div", null, h("div", { class: "slope-kind-title" }, "Negative"), h("div", { class: "slope-kind-desc" }, "Falls going right. Example: y = −x + 2"), h(Plane, { xr: [-4, 4], yr: [-4, 4], xs: 1, ys: 1, cell: 22, maxWidth: 260, label: "Line with negative slope", lines: [{ m: -1, b: 2, tone: 0 }] })),
        h("div", null, h("div", { class: "slope-kind-title" }, "Zero"), h("div", { class: "slope-kind-desc" }, "Flat line, rise = 0. Example: y = 2"), h(Plane, { xr: [-4, 4], yr: [-4, 4], xs: 1, ys: 1, cell: 22, maxWidth: 260, label: "Horizontal line with zero slope", lines: [{ m: 0, b: 2, tone: 0 }] })),
        h("div", null, h("div", { class: "slope-kind-title" }, "Undefined"), h("div", { class: "slope-kind-desc" }, "Straight up, run = 0. Example: x = −1"), h(Plane, { xr: [-4, 4], yr: [-4, 4], xs: 1, ys: 1, cell: 22, maxWidth: 260, label: "Vertical line with undefined slope", lines: [{ v: -1, tone: 0 }] }))
      ),
      h(FracEq, null),
      h("p", null, "Slope-intercept form is y = mx + b, where m is the slope and b is the y-intercept. A vertical line is the one line you cannot write that way.")
    ),
    h(
      "section",
      { id: "mistakes", class: "section" },
      h("h2", null, "Common mistakes to catch"),
      h(
        "div",
        { class: "mistake-list" },
        MISTAKES.map((x, i) =>
          h("div", { key: i, class: "mistake-item" }, h("span", { class: "mistake-num" }, i + 1), h("div", null, h("div", { class: "mistake-title" }, x.title), h("div", { class: "mistake-detail" }, x.detail)))
        )
      ),
      h("p", null, "Before you turn in your work, run this check on every answer:"),
      h(
        "ul",
        { class: "bullets" },
        h("li", null, "Does the sign of my slope match the picture? Uphill is positive and downhill is negative."),
        h("li", null, "Does my equation work when I plug in a point from the problem?"),
        h("li", null, "Is b the spot where the line crosses the y-axis, with the right sign?"),
        h("li", null, "Did I read the axis numbers, not just count squares?"),
        h("li", null, "Is my fraction simplified?")
      )
    ),
    h(
      "section",
      { id: "quiz", class: "section" },
      h("div", { class: "section-actions" }, h("button", { type: "button", class: "btn", onClick: () => setQAns({}) }, "Reset")),
      h("h2", null, "Quiz: 12 questions"),
      h("p", null, quizMsg),
      QUIZ.map((it, i) => {
        const picked = qAns[i];
        const done = picked !== undefined;
        const right = picked === it.ans;
        return h(
          Fragment,
          { key: "q" + i },
          h("hr", { class: "divider" }),
          h(
            "div",
            { style: { marginBottom: "1rem" } },
            h("div", { class: "quiz-q" }, "Question " + (i + 1) + ". " + it.q),
            it.fig ? h("div", { style: { maxWidth: "420px" } }, figPlane(it.fig, "Graph for question " + (i + 1))) : null,
            it.table ? tableBox(it.table) : null,
            h(
              "div",
              { class: "btn-row" },
              it.opts.map((o, j) =>
                h(
                  "button",
                  {
                    key: "o" + j,
                    type: "button",
                    class: "btn " + (done && j === it.ans ? "btn-primary" : "btn-quiet"),
                    onClick: () => {
                      if (qAns[i] === undefined) setQAns({ ...qAns, [i]: j });
                    },
                  },
                  "ABCD".charAt(j) + ". " + o
                )
              )
            ),
            done
              ? h(
                  Fragment,
                  null,
                  h("div", { class: "status " + (right ? "status-success" : "status-danger") }, right ? "Correct" : "Not quite. The answer is " + "ABCD".charAt(it.ans) + ": " + it.opts[it.ans]),
                  h("p", null, it.why)
                )
              : null
          )
        );
      }),
      h("hr", { class: "divider" }),
      h("p", null, quizMsg)
    ),
    h(
      "section",
      { id: "practice", class: "section" },
      h("h2", null, "Practice problems"),
      h("p", null, "Work each one on paper first, then press Show answer to check every step. Aim to get the setup right, not just the final number."),
      groups.map((g) =>
        h(
          Fragment,
          { key: g },
          h("h3", null, g),
          PRAC.map((p, idx) => ({ p, idx }))
            .filter((e) => e.p.g === g)
            .map((e) =>
              h(
                "div",
                { key: "p" + e.idx, class: "practice-block" },
                h("div", { class: "quiz-q" }, "Problem " + (e.idx + 1) + ". " + e.p.q),
                e.p.fig ? h("div", { style: { maxWidth: "420px" } }, figPlane(e.p.fig, "Graph for problem " + (e.idx + 1))) : null,
                e.p.table ? tableBox(e.p.table) : null,
                h(
                  "button",
                  {
                    type: "button",
                    class: "btn",
                    onClick: () => setPOpen({ ...pOpen, [e.idx]: !pOpen[e.idx] }),
                  },
                  pOpen[e.idx] ? "Hide answer" : "Show answer"
                ),
                pOpen[e.idx]
                  ? h(
                      Fragment,
                      null,
                      h("div", { class: "status status-accent" }, "Answer: " + e.p.ans),
                      h("ol", { class: "steps-list" }, e.p.steps.map((s, si) => h("li", { key: si }, s))),
                      e.p.afig ? h("div", { style: { maxWidth: "420px" } }, figPlane(e.p.afig, "Graph of the answer to problem " + (e.idx + 1))) : null
                    )
                  : null
              )
            )
        )
      )
    ),
    h(
      "section",
      { id: "generator", class: "section" },
      h("h2", null, "Endless practice: new problems"),
      h("p", null, "Pick a skill and press New problem for a fresh one. Every answer is computed, so you can keep going until it feels easy."),
      h(
        "div",
        { class: "btn-row" },
        GEN_KINDS.map((g) =>
          h(
            "button",
            {
              key: g.k,
              type: "button",
              class: "btn " + (g.k === gKind ? "btn-primary" : "btn-quiet"),
              onClick: () => {
                setGKind(g.k);
                setGSeed(Math.floor(Math.random() * 1000000000) + 1);
                setGOpen(false);
              },
            },
            g.label
          )
        )
      ),
      h("div", { class: "quiz-q", style: { marginTop: "1rem" } }, gen.q),
      gen.fig ? h("div", { style: { maxWidth: "460px" } }, figPlane(gen.fig, "Graph for the generated problem")) : null,
      h(
        "div",
        { class: "btn-row" },
        h("button", { type: "button", class: "btn", onClick: () => setGOpen(!gOpen) }, gOpen ? "Hide answer" : "Show answer"),
        h(
          "button",
          {
            type: "button",
            class: "btn btn-primary",
            onClick: () => {
              setGSeed(Math.floor(Math.random() * 1000000000) + 1);
              setGOpen(false);
            },
          },
          "New problem"
        )
      ),
      gOpen
        ? h(
            Fragment,
            null,
            h("div", { class: "status status-accent" }, "Answer: " + gen.ans),
            h("ol", { class: "steps-list" }, gen.steps.map((s, si) => h("li", { key: si }, s)))
          )
        : null
    )
  );
}

render(h(App, null), document.getElementById("app"));