// Price model for the calculator. Kept apart from the page so it can be tested and the workshop
// can change prices in one place. All prices in MDL, lengths in centimetres.

export const BLOCKS = {
  "143": { label: "Seria 143", walls: [300, 270, 240] },
  "135": { label: "Seria 135", walls: [270, 240, 220] },
  "102": { label: "Seria 102", walls: [330, 280, 250] },
  hrusciov: { label: "Hrușciovcă", walls: [230, 220, 200] },
  nou: { label: "Bloc nou", walls: [360, 300, 280] },
  casa: { label: "Casă / alt plan", walls: [400, 300, 300] },
};

export const SHAPES = {
  line: { label: "Pe un perete", runs: 1, corners: 0 },
  corner: { label: "În colț (L)", runs: 2, corners: 1 },
  u: { label: "Pe trei pereți (U)", runs: 3, corners: 2 },
};

// per metre of a full run: lower cabinets + wall cabinets + fittings
export const FRONTS = {
  pal: { label: "PAL Egger, mat", perMetre: 9200 },
  mdf: { label: "MDF vopsit, mat", perMetre: 13600 },
  oak: { label: "Furnir de stejar", perMetre: 17800 },
};

export const TOPS = {
  laminate: { label: "Blat laminat 38 mm", perMetre: 1150 },
  hpl: { label: "HPL compact 12 mm", perMetre: 3900 },
  quartz: { label: "Cuarț", perMetre: 7600 },
};

export const EXTRAS = {
  fridge: { label: "Frigider încorporat (coloană)", price: 9400 },
  oven: { label: "Cuptor în coloană", price: 6800 },
  led: { label: "Lumină LED sub dulapuri", price: 2300 },
  gola: { label: "Fără mânere (profil Gola)", factor: 0.12 },
  drawers: { label: "Sertare Blum Legrabox", price: 4200 },
};

const CORNER_MODULE = 2600; // carousel or blind-corner fittings
const DEPTH = 60; // a corner eats one cabinet depth from the second run
const MEASURE_AND_INSTALL = 2900;

/** Cabinet length actually built: walls minus the overlap in corners, minus columns that take wall space. */
export function cabinetLength({ shape, walls, extras = [] }) {
  const s = SHAPES[shape];
  let total = 0;
  for (let i = 0; i < s.runs; i++) total += Math.max(0, walls[i] - (i > 0 ? DEPTH : 0));
  // tall columns replace 60 cm of base + wall cabinets each
  total -= (extras.includes("fridge") ? 60 : 0) + (extras.includes("oven") ? 60 : 0);
  return Math.max(60, total);
}

export function estimate(choice) {
  const { shape, front, top, extras = [] } = choice;
  const metres = cabinetLength(choice) / 100;
  let fronts = metres * FRONTS[front].perMetre;
  if (extras.includes("gola")) fronts *= 1 + EXTRAS.gola.factor;
  const parts = {
    cabinets: Math.round(fronts),
    worktop: Math.round(metres * TOPS[top].perMetre), // the worktop follows the base cabinets
    corners: SHAPES[shape].corners * CORNER_MODULE,
    extras: extras.filter((e) => EXTRAS[e].price).reduce((s, e) => s + EXTRAS[e].price, 0),
    install: MEASURE_AND_INSTALL,
  };
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  // the real price is set after measuring; show an honest band, rounded to hundreds
  const round = (n) => Math.round(n / 100) * 100;
  return { metres, parts, low: round(total * 0.93), high: round(total * 1.08) };
}

export const lei = (n) => n.toLocaleString("ro-RO").replace(/\./g, " ") + " lei";
