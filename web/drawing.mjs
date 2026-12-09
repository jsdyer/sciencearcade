const mint = "#81efd3",
  sun = "#ffca65",
  ice = "#8dbffe",
  ink = "#edf7ff",
  muted = "#bacede",
  grid = "#385269",
  pi = Math.PI;
const fmt = (v, n = 1) =>
  v.toLocaleString("en-CA", {
    minimumFractionDigits: n,
    maximumFractionDigits: n,
  });
const line = (x, y, a, b, c = grid, w = 1, d = "") =>
  '<line x1="' +
  x +
  '" y1="' +
  y +
  '" x2="' +
  a +
  '" y2="' +
  b +
  '" stroke="' +
  c +
  '" stroke-width="' +
  w +
  '" stroke-dasharray="' +
  d +
  '"/>';
const dot = (x, y, r, c) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
const rect = (x, y, w, h, c, r = 5) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  c +
  '"/>';
const txt = (x, y, t, c = ink, size = 17, anchor = "start") =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" text-anchor="' +
  anchor +
  '" font-size="' +
  size +
  '" fill="' +
  c +
  '">' +
  t +
  "</text>";
const path = (points, c, w = 3, d = "") =>
  '<polyline points="' +
  points.map((p) => p.join(",")).join(" ") +
  '" fill="none" stroke="' +
  c +
  '" stroke-width="' +
  w +
  '" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="' +
  d +
  '"/>';
const series = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i));
export {
  mint,
  sun,
  ice,
  ink,
  muted,
  grid,
  pi,
  fmt,
  line,
  dot,
  rect,
  txt,
  path,
  series,
};
export function random(seed = 1729) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
