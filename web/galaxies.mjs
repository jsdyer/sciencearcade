import { curves } from "./sparc.mjs";
import {
  mint,
  sun,
  ice,
  muted,
  grid,
  fmt,
  line,
  dot,
  txt,
  path,
} from "./drawing.mjs";
export const names = Object.keys(curves);
export const dwarf = names.indexOf("DDO154");
export function prediction([r, , , gas, disk, bulge], speed, core, scale) {
  // A negative tabulated component represents an outward radial force.
  const square = (v) => Math.abs(v) * v;
  const base = square(gas) + scale * (0.5 * square(disk) + 0.7 * square(bulge));
  const total = base + ((speed * r) / Math.hypot(core, r)) ** 2;
  return [
    base < 0 ? null : Math.sqrt(base),
    total < 0 ? null : Math.sqrt(total),
  ];
}
export function mismatch(index, speed, core, scale) {
  let sum = 0;
  for (const row of curves[names[index]]) {
    const v = prediction(row, speed, core, scale)[1];
    if (v === null) return null;
    sum += (v - row[1]) ** 2;
  }
  return Math.sqrt(sum / curves[names[index]].length);
}
export function fit([index, , , scale, point]) {
  // Search just the two halo controls, holding the user's stellar mass fixed.
  let best = null,
    score = Infinity;
  for (let speed = 0; speed <= 400; speed += 2)
    for (let j = 1; j <= 100; j++) {
      const core = j / 5,
        err = mismatch(index, speed, core, scale);
      if (err !== null && err < score) {
        score = err;
        best = [index, speed, core, scale, point];
      }
    }
  return best;
}
export function selection(index, percent) {
  const rows = curves[names[index]],
    r = (rows.at(-1)[0] * percent) / 100;
  return rows.reduce((a, b) =>
    Math.abs(a[0] - r) <= Math.abs(b[0] - r) ? a : b,
  );
}
const value = (v) => (v === null ? "no circular solution" : fmt(v) + " km/s");
export function rotation([index, speed, core, scale, point]) {
  const name = names[index],
    rows = curves[name],
    selected = selection(index, point);
  const predicted = rows.map((row) => prediction(row, speed, core, scale));
  const last = rows.at(-1)[0],
    max =
      Math.ceil(
        Math.max(
          ...rows.map((r, i) => Math.max(r[1] + r[2], ...predicted[i])),
        ) / 10,
      ) * 10;
  const X = (r) => 53 + (444 * r) / last,
    Y = (v) => 211 - (163 * v) / max;
  let svg =
    txt(11, 22, name, mint, 20) +
    txt(155, 21, "● Data", sun) +
    txt(232, 21, "– – Gas + stars", ice, 16) +
    txt(378, 21, "━ With halo", mint, 16);
  for (let i = 0; i <= 4; i++) {
    const y = Y((max * i) / 4);
    svg +=
      line(53, y, 497, y) +
      txt(46, y + 5, fmt((max * i) / 4, max % 4 ? 1 : 0), muted, 15, "end") +
      txt(
        X((last * i) / 4),
        231,
        fmt((last * i) / 4, last < 4 ? 2 : 1),
        muted,
        15,
        "middle",
      );
  }
  svg +=
    txt(52, 42, "Speed (km/s)", muted, 14) +
    txt(273, 255, "Distance from centre (kpc)", muted, 16, "middle");
  for (const j of [1, 0]) {
    let pts = [];
    const flush = () => {
      if (pts.length)
        svg += path(pts, j ? mint : ice, j ? 3.5 : 2.5, j ? "" : "6 5");
      pts = [];
    };
    rows.forEach(([r], i) => {
      const v = predicted[i][j];
      if (v === null) flush();
      else pts.push([X(r), Y(v)]);
    });
    flush();
  }
  svg += line(X(selected[0]), 48, X(selected[0]), 211, muted, 1, "3 3");
  for (const row of rows) {
    const [r, v, e] = row,
      x = X(r);
    svg += line(x, Y(v + e), x, Y(Math.max(0, v - e)), sun, 1.5);
    if (row === selected)
      svg += dot(x, Y(v), 8, "white") + dot(x, Y(v), 6, grid);
    svg += dot(x, Y(v), 3.4, sun);
  }
  const [visible, total] = prediction(selected, speed, core, scale);
  return [
    svg,
    "<b>" +
      name +
      " · " +
      fmt(selected[0], 2) +
      " kpc</b> · Measured " +
      fmt(selected[1], 2) +
      " ± " +
      fmt(selected[2], 2) +
      " km/s. Gas and stars give " +
      value(visible) +
      ". With your halo, " +
      value(total) +
      ".",
    "Gold dots show " +
      rows.length +
      " SPARC measurements with reported random errors. The dashed line uses gas and stars. The green line adds your halo. Gaps mean the model has no circular solution there.",
  ];
}
export const galaxyDemo = {
  slug: "galaxy-rotation",
  short: "Galaxy rotation",
  field: "Astronomy",
  kind: "Observations and model",
  title: "What keeps the outside of a galaxy moving so fast?",
  hook: "The gold dots are real measurements. Start with gas and stars, then turn up the dark halo speed. Can you get the green curve to follow the dots? Try another galaxy and see if the same settings work.",
  tags:
    "dark matter missing mass SPARC rotation curves DDO 154 galaxy speeds astronomy " +
    names.join(" "),
  controls: [
    ["Galaxy", 0, names.length - 1, 1, dwarf, (i) => names[i]],
    ["Halo speed far out", 0, 400, 2, 0, (x) => x + " km/s"],
    ["Halo core radius", 0.2, 20, 0.2, 2, (x) => fmt(x) + " kpc"],
    ["Stellar mass multiplier", 0.2, 2, 0.1, 1, (x) => fmt(x) + "×"],
    ["Inspect radius", 0, 100, 0.001, 100, (x) => x + "%"],
  ],
  drag: {
    control: 4,
    left: 53,
    right: 497,
    prompt: "Tap the curve to inspect the nearest gold dot.",
  },
  preset: ["Try a halo in DDO 154", dwarf, 48, 2, 1, 100],
  sweep: [1, 0, 120, 60, "Grow the halo"],
  question:
    "Near the outermost measured point of DDO 154, how does the gas and stars prediction at the default stellar mass compare with the observed speed?",
  answers: ["Too slow", "Almost exact", "Too fast"],
  correct: 0,
  answer:
    "The gas and stars predict about 16 km/s there. The measured speed is 45.5 km/s. Adding a halo can bring the model closer.",
  related: ["lens", "chirp", "orbit"],
  draw: rotation,
  notes:
    '<p>Each dot comes from a published rotation curve. A kiloparsec (kpc) is about 3,262 light years. Error bars stop at zero on the plot. They omit uncertainties such as galaxy inclination. Nearby points can share systematic errors.</p><p>We add signed squared speed contributions from the SPARC gas, disk and bulge models. The default stellar mass-to-light ratios are 0.5 for disks and 0.7 for bulges in solar units at 3.6 micrometres. The multiplier scales both. Gas already includes helium. The illustrative halo adds v² = V²r²/(r² + a²) at radius r, with outer speed V and core radius a. Curves join estimates at the measured radii.</p><p>“Find a closer curve” searches the available halo settings for the smallest root mean square speed difference across the galaxy, giving every point equal weight. It keeps your stellar mass setting. This simple fit cannot identify dark matter particles or settle competing explanations. Other mass distributions and modified gravity can also change the predicted speeds.</p><p>Adapted from Federico Lelli, Stacy McGaugh and James Schombert, <a href="https://astroweb.cwru.edu/SPARC/">SPARC</a> (2016), Table 2. <a href="https://zenodo.org/records/16284118">Archived data</a> under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. CoolCode selected columns, regrouped the 3,391 rows by galaxy and calculated the curves. <a href="https://doi.org/10.3847/0004-6256/152/6/157">Read the paper</a>.</p>',
};
