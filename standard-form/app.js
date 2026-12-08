import { h, render, Fragment } from "https://esm.sh/preact@10.19.3";
import { useState } from "https://esm.sh/preact@10.19.3/hooks";
import {
  sn,
  stdForm,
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
} from "./math.js";
import { Plane, figPlane } from "./plane.js";

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function Stepper({ label, value, onMinus, onPlus }) {
  return h(
    "div",
    { class: "stepper" },
    h("div", { class: "stepper-label" }, label),
    h("button", { type: "button", class: "btn", onClick: onMinus }, "−"),
    h("div", { class: "stepper-value" }, value),
    h("button", { type: "button", class: "btn", onClick: onPlus }, "+")
  );
}

function Steps({ steps }) {
  return h(
    "div",
    { class: "steps-block" },
    steps.map((s, i) =>
      h("div", { key: i, style: { marginBottom: "0.65rem" } }, h("div", { class: "step-title" }, s.title), s.detail ? h("div", { class: "step-detail" }, s.detail) : null)
    )
  );
}

function App() {
  const [A, setA] = useState(2);
  const [B, setB] = useState(3);
  const [C, setC] = useState(12);
  const [mN, setMN] = useState(-3);
  const [mD, setMD] = useState(4);
  const [bSi, setBSi] = useState(5);
  const [coverStep, setCoverStep] = useState(0);
  const [x1, setX1] = useState(1);
  const [y1, setY1] = useState(2);
  const [x2, setX2] = useState(3);
  const [y2, setY2] = useState(8);
  const [px1, setPx1] = useState(-2);
  const [py1, setPy1] = useState(5);
  const [pmN, setPmN] = useState(-1);
  const [pmD, setPmD] = useState(2);
  const [qAns, setQAns] = useState({});
  const [pOpen, setPOpen] = useState({});
  const [gKind, setGKind] = useState("intercepts");
  const [gSeed, setGSeed] = useState(2024);
  const [gOpen, setGOpen] = useState(false);

  const setCoef = (which, delta) => {
    if (which === "A") {
      const v = clamp(A + delta, 0, 8);
      if (v === 0 && B === 0) setB(1);
      setA(v);
    } else if (which === "B") {
      const v = clamp(B + delta, 0, 8);
      if (v === 0 && A === 0) setA(1);
      setB(v);
    } else setC(clamp(C + delta, -16, 16) || 1);
  };

  const info = analyzeStd(A, B, C);
  const coverSteps = coverUpSteps(A, B, C);
  const twoPt = lineFromTwoPoints(x1, y1, x2, y2);
  const ptSl = lineFromPointSlope(px1, py1, pmN, pmD);

  const answered = Object.keys(qAns).length;
  let correct = 0;
  QUIZ.forEach((it, i) => {
    if (qAns[i] === it.ans) correct++;
  });
  const quizDone = answered === QUIZ.length;
  const quizMsg = !quizDone
    ? "Score: " + correct + " correct out of " + answered + " answered (" + QUIZ.length + " questions in all)."
    : correct >= 11
      ? "Final score: " + correct + " of " + QUIZ.length + ". Strong work — reset and run it again."
      : "Final score: " + correct + " of " + QUIZ.length + ". Review mistakes, then reset and try again.";

  const gen = genProblem(gKind, gSeed);
  const groups = [];
  PRAC.forEach((p) => {
    if (groups.indexOf(p.g) < 0) groups.push(p.g);
  });

  const toc = [
    ["explorer", "Explore Ax + By = C"],
    ["converter", "Convert forms"],
    ["cover-up", "Cover-up graphing"],
    ["writing", "Write equations"],
    ["mistakes", "Common mistakes"],
    ["quiz", "Quiz"],
    ["practice", "Practice"],
    ["generator", "Endless practice"],
  ];

  return h(
    Fragment,
    null,
    h(
      "aside",
      { class: "callout" },
      h("strong", null, "Night before the test"),
      "Confirm intercepts with cover-up, practice one conversion each direction, check slope = −A/B, make A positive and reduce gcd, then skim the checklist and do a few quiz questions."
    ),
    h(
      "nav",
      { class: "toc", "aria-label": "On this page" },
      h("h2", null, "On this page"),
      h("ul", null, toc.map(([id, label]) => h("li", { key: id }, h("a", { href: "#" + id }, label))))
    ),
    h(
      "section",
      { id: "explorer", class: "section" },
      h("h2", null, "Explorer: Ax + By = C"),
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
            label: "Graph of " + info.eq,
            lines: info.lines,
            pts: info.pts,
          })
        ),
        h(
          "div",
          { class: "flex-controls" },
          h("div", { class: "eq-heading" }, info.eq),
          h(Stepper, { label: "A (on x)", value: sn(A), onMinus: () => setCoef("A", -1), onPlus: () => setCoef("A", 1) }),
          h(Stepper, { label: "B (on y)", value: sn(B), onMinus: () => setCoef("B", -1), onPlus: () => setCoef("B", 1) }),
          h(Stepper, { label: "C (constant)", value: sn(C), onMinus: () => setCoef("C", -1), onPlus: () => setCoef("C", 1) }),
          h(
            "div",
            { class: "btn-row" },
            h("button", { type: "button", class: "btn", onClick: () => { setA(2); setB(3); setC(12); } }, "Nice intercepts"),
            h("button", { type: "button", class: "btn", onClick: () => { setA(2); setB(-4); setC(8); } }, "Negative B"),
            h("button", { type: "button", class: "btn", onClick: () => { setA(0); setB(2); setC(8); } }, "Horizontal (A=0)"),
            h("button", { type: "button", class: "btn", onClick: () => { setA(3); setB(0); setC(9); } }, "Vertical (B=0)"),
            h("button", { type: "button", class: "btn", onClick: () => { setA(4); setB(6); setC(10); } }, "Reduce gcd")
          ),
          info.note ? h("p", null, info.note) : null,
          h(
            "dl",
            { class: "props" },
            h(Fragment, null, h("dt", null, "x-intercept"), h("dd", null, info.xIntText)),
            h(Fragment, null, h("dt", null, "y-intercept"), h("dd", null, info.yIntText)),
            h(Fragment, null, h("dt", null, "Slope"), h("dd", null, info.slopeText)),
            h(Fragment, null, h("dt", null, "Slope-intercept"), h("dd", null, info.siText))
          ),
          h(
            "ul",
            { class: "bullets" },
            h("li", null, "x-intercept: set y = 0 → x = C/A when A ≠ 0."),
            h("li", null, "y-intercept: set x = 0 → y = C/B when B ≠ 0."),
            h("li", null, "Slope m = −A/B when B ≠ 0 (rewrite as y = mx + b).")
          )
        )
      )
    ),
    h(
      "section",
      { id: "converter", class: "section" },
      h("h2", null, "Step-by-step converter"),
      h("h3", null, "Standard form → slope-intercept"),
      h("p", null, "Uses the explorer coefficients A = " + sn(A) + ", B = " + sn(B) + ", C = " + sn(C) + "."),
      h(Steps, { steps: stdToSISteps(A, B, C) }),
      h("h3", null, "Slope-intercept → standard form"),
      h(
        "div",
        { class: "btn-row" },
        h(Stepper, { label: "m numerator", value: sn(mN), onMinus: () => setMN(clamp(mN - 1, -8, 8)), onPlus: () => setMN(clamp(mN + 1, -8, 8)) }),
        h(Stepper, { label: "m denominator", value: sn(mD), onMinus: () => setMD(clamp(mD - 1, 1, 6)), onPlus: () => setMD(clamp(mD + 1, 1, 6)) }),
        h(Stepper, { label: "b", value: sn(bSi), onMinus: () => setBSi(clamp(bSi - 1, -8, 8)), onPlus: () => setBSi(clamp(bSi + 1, -8, 8)) })
      ),
      h(Steps, { steps: siToStdSteps(mN, mD, bSi) })
    ),
    h(
      "section",
      { id: "cover-up", class: "section" },
      h("h2", null, "Graphing with intercepts (cover-up)"),
      h("p", null, "Walk through the cover-up method for " + stdForm(A, B, C) + "."),
      h(Steps, { steps: coverSteps.slice(0, coverStep + 1) }),
      h(
        "div",
        { class: "btn-row" },
        h("button", { type: "button", class: "btn btn-primary", onClick: () => setCoverStep(Math.min(coverStep + 1, coverSteps.length - 1)) }, "Next step"),
        h("button", { type: "button", class: "btn", onClick: () => setCoverStep(0) }, "Restart"),
        h("button", { type: "button", class: "btn", onClick: () => setCoverStep(coverSteps.length - 1) }, "Show all")
      )
    ),
    h(
      "section",
      { id: "writing", class: "section" },
      h("h2", null, "Writing standard form"),
      h("h3", null, "From two points"),
      h(
        "div",
        { class: "btn-row" },
        h(Stepper, { label: "x₁", value: sn(x1), onMinus: () => setX1(clamp(x1 - 1, -6, 6)), onPlus: () => setX1(clamp(x1 + 1, -6, 6)) }),
        h(Stepper, { label: "y₁", value: sn(y1), onMinus: () => setY1(clamp(y1 - 1, -6, 6)), onPlus: () => setY1(clamp(y1 + 1, -6, 6)) }),
        h(Stepper, { label: "x₂", value: sn(x2), onMinus: () => setX2(clamp(x2 - 1, -6, 6)), onPlus: () => setX2(clamp(x2 + 1, -6, 6)) }),
        h(Stepper, { label: "y₂", value: sn(y2), onMinus: () => setY2(clamp(y2 - 1, -6, 6)), onPlus: () => setY2(clamp(y2 + 1, -6, 6)) })
      ),
      h("p", { class: "eq-heading" }, stdForm(twoPt.A, twoPt.B, twoPt.C)),
      h("ol", { class: "steps-list" }, twoPt.steps.map((s, i) => h("li", { key: i }, s))),
      h("h3", null, "From a point and a slope"),
      h(
        "div",
        { class: "btn-row" },
        h(Stepper, { label: "x₁", value: sn(px1), onMinus: () => setPx1(clamp(px1 - 1, -6, 6)), onPlus: () => setPx1(clamp(px1 + 1, -6, 6)) }),
        h(Stepper, { label: "y₁", value: sn(py1), onMinus: () => setPy1(clamp(py1 - 1, -6, 6)), onPlus: () => setPy1(clamp(py1 + 1, -6, 6)) }),
        h(Stepper, { label: "rise", value: sn(pmN), onMinus: () => setPmN(clamp(pmN - 1, -6, 6)), onPlus: () => setPmN(clamp(pmN + 1, -6, 6)) }),
        h(Stepper, { label: "run", value: sn(pmD), onMinus: () => setPmD(clamp(pmD - 1, 1, 6)), onPlus: () => setPmD(clamp(pmD + 1, 1, 6)) })
      ),
      h("p", { class: "eq-heading" }, stdForm(ptSl.A, ptSl.B, ptSl.C)),
      h("ol", { class: "steps-list" }, ptSl.steps.map((s, i) => h("li", { key: i }, s)))
    ),
    h(
      "section",
      { id: "mistakes", class: "section" },
      h("h2", null, "Common mistakes"),
      h(
        "div",
        { class: "mistake-list" },
        MISTAKES.map((x, i) =>
          h("div", { key: i, class: "mistake-item" }, h("span", { class: "mistake-num" }, i + 1), h("div", null, h("div", { class: "mistake-title" }, x.title), h("div", { class: "mistake-detail" }, x.detail)))
        )
      ),
      h("p", null, "Quick checklist before you submit:"),
      h(
        "ul",
        { class: "bullets" },
        h("li", null, "Slope from standard form is −A/B, not A/B."),
        h("li", null, "When dividing by negative B, flip signs on every term."),
        h("li", null, "Clear fractions; make A ≥ 0; divide out the gcd."),
        h("li", null, "x-intercept uses y = 0; y-intercept uses x = 0."),
        h("li", null, "Plug a test point if you are unsure.")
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
            null,
            h("div", { class: "quiz-q" }, "Question " + (i + 1) + ". " + it.q),
            it.fig ? h("div", { style: { maxWidth: "420px" } }, figPlane(it.fig, "Graph for question " + (i + 1))) : null,
            h(
              "div",
              { class: "btn-row" },
              it.opts.map((o, j) =>
                h(
                  "button",
                  {
                    key: j,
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
              ? h(Fragment, null, h("div", { class: "status " + (right ? "status-success" : "status-danger") }, right ? "Correct" : "Not quite. The answer is " + "ABCD".charAt(it.ans) + ": " + it.opts[it.ans]), h("p", null, it.why))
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
      h("p", null, "Work on paper first, then show the answer to compare steps."),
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
                { key: e.idx, class: "practice-block" },
                h("div", { class: "quiz-q" }, "Problem " + (e.idx + 1) + ". " + e.p.q),
                e.p.fig ? h("div", { style: { maxWidth: "420px" } }, figPlane(e.p.fig, "Graph")) : null,
                h(
                  "button",
                  { type: "button", class: "btn", onClick: () => setPOpen({ ...pOpen, [e.idx]: !pOpen[e.idx] }) },
                  pOpen[e.idx] ? "Hide answer" : "Show answer"
                ),
                pOpen[e.idx]
                  ? h(Fragment, null, h("div", { class: "status status-accent" }, "Answer: " + e.p.ans), h("ol", { class: "steps-list" }, e.p.steps.map((s, si) => h("li", { key: si }, s))), e.p.afig ? figPlane(e.p.afig, "Answer graph") : null)
                  : null
              )
            )
        )
      )
    ),
    h(
      "section",
      { id: "generator", class: "section" },
      h("h2", null, "Endless practice"),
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
                setGSeed(Math.floor(Math.random() * 1e9) + 1);
                setGOpen(false);
              },
            },
            g.label
          )
        )
      ),
      h("div", { class: "quiz-q", style: { marginTop: "1rem" } }, gen.q),
      gen.fig ? h("div", { style: { maxWidth: "460px" } }, figPlane(gen.fig, "Generated graph")) : null,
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
              setGSeed(Math.floor(Math.random() * 1e9) + 1);
              setGOpen(false);
            },
          },
          "New problem"
        )
      ),
      gOpen ? h(Fragment, null, h("div", { class: "status status-accent" }, "Answer: " + gen.ans), h("ol", { class: "steps-list" }, gen.steps.map((s, si) => h("li", { key: si }, s)))) : null
    )
  );
}

render(h(App, null), document.getElementById("app"));