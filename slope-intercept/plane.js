/** SVG coordinate plane — grid, lines, rise/run segments, click targets */
import { h } from "https://esm.sh/preact@10.19.3";
import { sn, clipSeg } from "./math.js";

const LINE_COLORS = ["var(--line-1)", "var(--line-2)", "var(--line-3)"];

function col(i) {
  return LINE_COLORS[(i ?? 0) % 3];
}

export function Plane(props) {
  const { xr, yr, xs, ys, cell } = props;
  const pad = 28;
  const nx = Math.round((xr[1] - xr[0]) / xs);
  const ny = Math.round((yr[1] - yr[0]) / ys);
  const w = nx * cell;
  const hgt = ny * cell;
  const W = w + 2 * pad;
  const H = hgt + 2 * pad;
  const px = (x) => pad + ((x - xr[0]) / (xr[1] - xr[0])) * w;
  const py = (y) => pad + ((yr[1] - y) / (yr[1] - yr[0])) * hgt;
  const xl = props.xl ?? xs;
  const yl = props.yl ?? ys;
  const els = [];

  for (let i = 0; i <= nx; i++) {
    const x = xr[0] + i * xs;
    const axis = Math.abs(x) < 1e-9;
    els.push(
      h("line", {
        key: "gv" + i,
        x1: px(x),
        y1: pad,
        x2: px(x),
        y2: pad + hgt,
        stroke: axis ? "var(--text-secondary)" : "var(--border-subtle)",
        strokeWidth: axis ? 1.6 : 1,
      })
    );
    const k = x / xl;
    if (!axis && Math.abs(k - Math.round(k)) < 1e-9) {
      els.push(
        h("text", {
          key: "tx" + i,
          x: px(x),
          y: py(0) + 14,
          fontSize: 11,
          textAnchor: "middle",
          fill: "var(--text-tertiary)",
          fontFamily: "var(--font)",
        }, sn(Math.round(x * 100) / 100))
      );
    }
  }
  for (let j = 0; j <= ny; j++) {
    const y = yr[0] + j * ys;
    const axis = Math.abs(y) < 1e-9;
    els.push(
      h("line", {
        key: "gh" + j,
        x1: pad,
        y1: py(y),
        x2: pad + w,
        y2: py(y),
        stroke: axis ? "var(--text-secondary)" : "var(--border-subtle)",
        strokeWidth: axis ? 1.6 : 1,
      })
    );
    const k = y / yl;
    if (!axis && Math.abs(k - Math.round(k)) < 1e-9) {
      els.push(
        h("text", {
          key: "ty" + j,
          x: px(0) - 6,
          y: py(y) + 4,
          fontSize: 11,
          textAnchor: "end",
          fill: "var(--text-tertiary)",
          fontFamily: "var(--font)",
        }, sn(Math.round(y * 100) / 100))
      );
    }
  }
  els.push(
    h("text", { key: "xn", x: pad + w - 4, y: py(0) - 6, fontSize: 12, textAnchor: "end", fill: "var(--text-secondary)", fontFamily: "var(--font)" }, "x"),
    h("text", { key: "yn", x: px(0) + 8, y: pad + 12, fontSize: 12, textAnchor: "start", fill: "var(--text-secondary)", fontFamily: "var(--font)" }, "y")
  );

  (props.lines ?? []).forEach((ln, i) => {
    let seg = null;
    if (ln.v !== undefined) seg = [ln.v, yr[0], ln.v, yr[1]];
    else {
      const m = ln.m ?? 0;
      const b = ln.b ?? 0;
      seg = clipSeg(xr[0], m * xr[0] + b, xr[1], m * xr[1] + b, xr[0], xr[1], yr[0], yr[1]);
    }
    if (seg) {
      els.push(
        h("line", {
          key: "ln" + i,
          x1: px(seg[0]),
          y1: py(seg[1]),
          x2: px(seg[2]),
          y2: py(seg[3]),
          stroke: col(ln.tone),
          strokeWidth: 3,
          strokeLinecap: "round",
        })
      );
    }
  });

  (props.segs ?? []).forEach((s, i) => {
    els.push(
      h("line", {
        key: "sg" + i,
        x1: px(s.x0),
        y1: py(s.y0),
        x2: px(s.x1),
        y2: py(s.y1),
        stroke: col(s.tone ?? 2),
        strokeWidth: 3,
        strokeDasharray: "6 4",
        strokeLinecap: "round",
      })
    );
  });

  (props.pts ?? []).forEach((p, i) => {
    els.push(
      h("circle", {
        key: "pt" + i,
        cx: px(p.x),
        cy: py(p.y),
        r: 6,
        fill: col(p.tone ?? 1),
        stroke: "var(--text)",
        strokeWidth: 1.5,
      })
    );
    if (p.l) {
      els.push(
        h("text", {
          key: "pl" + i,
          x: px(p.x) + 9,
          y: py(p.y) - 9,
          fontSize: 12,
          fill: "var(--text)",
          fontFamily: "var(--font)",
          stroke: "var(--bg-card)",
          strokeWidth: 3,
          paintOrder: "stroke",
        }, p.l)
      );
    }
  });

  (props.labs ?? []).forEach((l, i) => {
    els.push(
      h("text", {
        key: "lb" + i,
        x: px(l.x) + (l.dx ?? 0),
        y: py(l.y) + (l.dy ?? 0),
        fontSize: 12,
        textAnchor: l.anchor ?? "middle",
        fill: "var(--text)",
        fontFamily: "var(--font)",
        stroke: "var(--bg-card)",
        strokeWidth: 3,
        paintOrder: "stroke",
      }, l.t)
    );
  });

  const onHit = props.onHit;
  if (onHit) {
    for (let x = Math.ceil(xr[0]); x <= xr[1]; x++) {
      for (let y = Math.ceil(yr[0]); y <= yr[1]; y++) {
        els.push(
          h("circle", {
            key: "hit" + x + "_" + y,
            cx: px(x),
            cy: py(y),
            r: cell * 0.45,
            fill: "transparent",
            style: { cursor: "pointer" },
            onClick: () => onHit(x, y),
          })
        );
      }
    }
  }

  els.unshift(
    h("rect", {
      key: "bg",
      x: pad,
      y: pad,
      width: w,
      height: hgt,
      fill: "var(--bg-card)",
      stroke: "var(--border)",
    })
  );

  return h(
    "svg",
    {
      class: "graph",
      viewBox: "0 0 " + W + " " + H,
      width: "100%",
      role: "img",
      "aria-label": props.label,
      style: { display: "block", maxWidth: props.maxWidth ? props.maxWidth + "px" : "100%" },
    },
    els
  );
}

export function figPlane(f, label, big) {
  const cell = big ? 30 : 28;
  const span = f.xr[1] - f.xr[0];
  return h(Plane, {
    xr: f.xr,
    yr: f.yr,
    xs: f.xs,
    ys: f.ys,
    cell: span > 10 ? 22 : cell,
    maxWidth: span > 10 ? 460 : 400,
    label,
    lines: f.lines.map((l) => ({ ...l, tone: 0 })),
    pts: f.pts.map((p) => ({ ...p, tone: 1 })),
  });
}

export function tableBox(tb) {
  return h(
    "div",
    { style: { maxWidth: "440px", overflowX: "auto" } },
    h(
      "table",
      { class: "data-table" },
      h("tr", null, h("th", null, "x"), ...tb.x.map((v, i) => h("td", { key: "x" + i }, sn(v)))),
      h("tr", null, h("th", null, "y"), ...tb.y.map((v, i) => h("td", { key: "y" + i }, sn(v))))
    )
  );
}