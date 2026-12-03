// Draws the kitchen from above, to scale, the way the measurer sketches it on site.
// Units are centimetres; the SVG viewBox does the scaling.

const FRONT_COLOURS = { pal: "#f4f2ee", mdf: "#6f8a76", oak: "#c08a52" };
const TOP_COLOURS = { laminate: "#d9cbb6", hpl: "#25282b", quartz: "#eeece8" };
const INK = "#050f16";
const D = 60; // cabinet depth
const GAP = 2; // gap between modules, reads as the joint between doors

const rect = (x, y, w, h, fill, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;

/** Split a run into door modules of 60/45/40 cm, the way a workshop would. */
function modules(length) {
  const out = [];
  let left = length;
  while (left >= 60) {
    if (left - 60 === 0 || left - 60 >= 40) { out.push(60); left -= 60; }
    else if (left >= 45 && (left - 45 === 0 || left - 45 >= 40)) { out.push(45); left -= 45; }
    else { out.push(40); left -= 40; }
  }
  if (left > 0) out.push(left); // a filler panel
  return out;
}

function run(x, y, length, horizontal, front, top) {
  let svg = "";
  let pos = 0;
  for (const m of modules(length)) {
    const [rx, ry, rw, rh] = horizontal ? [x + pos, y, m - GAP, D] : [x, y + pos, D, m - GAP];
    svg += rect(rx, ry, rw, rh, TOP_COLOURS[top]);
    // the visible door edge on the room side
    svg += horizontal ? rect(rx, ry + D - 8, rw, 8, FRONT_COLOURS[front]) : rect(rx + D - 8, ry, 8, rh, FRONT_COLOURS[front]);
    pos += m;
  }
  return svg;
}

export function drawPlan({ shape, walls, front, top, extras = [] }) {
  const [a, b, c] = walls;
  const depth = Math.max(shape === "line" ? 250 : b, shape === "u" ? c : 0, 220);
  const pad = 46;
  let svg = "";

  // walls
  const wall = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="7" stroke-linecap="square"/>`;
  svg += wall(0, 0, a, 0) + wall(0, 0, 0, depth) + wall(a, 0, a, depth);

  // columns sit at the right end of the first run
  let firstRun = a;
  const columns = [];
  if (extras.includes("fridge")) columns.push("frigider");
  if (extras.includes("oven")) columns.push("cuptor");
  firstRun -= columns.length * 60;
  columns.forEach((label, i) => {
    const x = firstRun + i * 60;
    svg += rect(x, 0, 58, D, INK);
    svg += `<text x="${x + 29}" y="${D / 2 + 4}" text-anchor="middle" fill="#ff7a1f" font-size="11">${label}</text>`;
  });

  const startX = shape !== "line" ? D : 0;
  svg += run(startX, 0, Math.max(0, firstRun - startX), true, front, top);
  if (shape !== "line") svg += run(0, 0, b, false, front, top);
  if (shape === "u") svg += run(a - D, D, c - D, false, front, top);

  // sink and hob on the first run
  const usable = firstRun - startX;
  if (usable >= 120) {
    const sx = startX + usable * 0.3;
    svg += `<rect x="${sx}" y="10" width="44" height="38" rx="6" fill="#b9bfc4"/><circle cx="${sx + 22}" cy="29" r="3" fill="${INK}"/>`;
    const hx = startX + usable * 0.72;
    for (const [dx, dy, r] of [[12, 16, 8], [36, 16, 6], [12, 40, 6], [36, 40, 8]]) {
      svg += `<circle cx="${hx + dx}" cy="${dy}" r="${r}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
    }
  }

  // dimensions, written the way the measurer writes them
  const label = (x, y, text, rotate = false) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="15" fill="${INK}"${rotate ? ` transform="rotate(-90 ${x} ${y})"` : ""}>${text}</text>`;
  svg += label(a / 2, -18, `${a} cm`);
  if (shape !== "line") svg += label(-22, b / 2, `${b} cm`, true);
  if (shape === "u") svg += label(a + 26, c / 2, `${c} cm`, true);

  return `<svg viewBox="${-pad} ${-pad} ${a + pad * 2} ${depth + pad * 1.4}" role="img"
    aria-label="Planul bucătăriei văzut de sus: ${a} cm${shape !== "line" ? `, ${b} cm` : ""}${shape === "u" ? `, ${c} cm` : ""}"
    font-family="Source Serif 4, Georgia, serif">${svg}</svg>`;
}
