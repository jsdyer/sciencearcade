import { models, source } from "./data.mjs";

export const views = [
  {
    id: "sodium", label: "Sodium pair", question: "Which star is the giant?",
    hint: "Two stars, both at 4,000 K. Look between the two sodium dips. Which curve climbs higher?",
    result: "The giant’s light recovers more between the dips. The dwarf has 1,000 times the surface gravity. Its broader sodium lines overlap more in these models.",
    range: [588, 590.5], decimals: 3, start: 589.345,
    lines: [[588.995, "D₂"], [589.592, "D₁"]], stars: ["dwarf", "giant"],
  },
  {
    id: "hydrogen", label: "Hydrogen", question: "How deep is the hydrogen line?",
    hint: "Look at the dip in red light near 656.28 nm. Compare the two cool stars with the hotter pair.",
    result: "The giant dips below the dwarf near the centre of this hydrogen line. The two stars trade places compared with the gap between the sodium lines.",
    range: [654.5, 658], decimals: 3, start: 656.282, lines: [[656.282, "Hα"]],
  },
  {
    id: "visible", label: "Visible light", question: "Where does each star shine most?",
    hint: "The red dwarf and Sun-like star have the same surface gravity. Compare how much light each emits toward the blue end on the left.",
    result: "The cooler stars peak toward the red end of this window. The hot Vega-like model peaks toward the blue. Each star has its own 100% reference.",
    range: [380, 750], decimals: 1, start: 500,
    lines: [[486.128, "Hβ"], [589.3, "Na"], [656.282, "Hα"]],
  },
];

export function spectrum({ raw }) {
  const points = [];
  for (const [x, y] of raw) {
    const nm = 10 ** (Number(x) + 7);
    const flux = 10 ** (Number(y) - 7);
    const previous = points.at(-1);
    if (x === "" || y === "" || !Number.isFinite(nm + flux) || nm <= 0 || flux <= 0 ||
        nm < previous?.[0] || (nm === previous?.[0] && flux !== previous[1])) {
      throw new Error("Check the wavelength and flux columns.");
    }
    if (nm !== previous?.[0]) points.push([nm, flux]);
  }
  return points;
}

export function seriesFor(view, catalogue = models) {
  const [lo, hi] = view.range;
  return (view.stars || catalogue.map(s => s.id)).map(id => {
    const star = catalogue.find(s => s.id === id);
    const samples = spectrum(star);
    const first = samples.findIndex(([x]) => x >= lo);
    const stop = samples.findIndex(([x]) => x > hi);
    if (first < 1 || stop - first < 2) throw new Error("Insufficient sampling for this window.");
    const peak = Math.max(...samples.slice(first, stop).map(([, flux]) => flux));
    // Bracket both edges for interpolation. The reference uses only points inside the plot.
    const points = samples.slice(first - 1, stop + 1).map(([x, flux]) => [x, flux / peak]);
    return { ...star, points };
  });
}

export function atWavelength(points, wave) {
  const j = points.findIndex(([x]) => x >= wave);
  if (j < 0 || wave < points[0][0]) throw new RangeError("Outside this model.");
  if (points[j][0] === wave) return points[j][1];
  const [x0, y0] = points[j - 1], [x1, y1] = points[j];
  return y0 + (wave - x0) * (y1 - y0) / (x1 - x0);
}

export function readView(fragment) {
  const params = new URLSearchParams(fragment.replace(/^#/, ""));
  const view = views.find(v => v.id === params.get("view")) || views[0];
  const raw = params.get("nm"), nm = Number(raw);
  const [lo, hi] = view.range;
  const wave = nm >= lo && nm <= hi ? Number(nm.toFixed(view.decimals)) : view.start;
  return { view, wave };
}

export function exportCsv() {
  const table = ["model,teff_K,logg_cgs,log10_metallicity_solar,mass_solar,sample,log10_wavelength_cm,log10_surface_flux_cgs_per_cm,wavelength_nm,surface_flux_erg_s-1_cm-2_nm-1,source"];
  for (const star of models) {
    star.raw.forEach(([x, y], i) => table.push([
      star.name, star.t, star.g, 0, 1, i + 1, x, y,
      (10 ** (+x + 7)).toFixed(7), (10 ** (+y - 7)).toPrecision(8), source,
    ].join(",")));
  }
  return table.join("\r\n") + "\r\n";
}
