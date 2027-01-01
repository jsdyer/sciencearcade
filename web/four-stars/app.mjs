import { views, seriesFor, readView, atWavelength, exportCsv } from "./model.mjs";

const byId = id => document.getElementById(id);
const plot = byId("plot"), slider = byId("slider");
let current, series, left, right, toX, toY;
function svg(parent, tag, attrs, text = "") {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  node.textContent = text;
  parent.append(node);
  return node;
}

function draw() {
  const width = plot.clientWidth;
  if (!width) return;
  const narrow = width < 520, height = narrow ? 220 : 303;
  const [lo, hi] = current.range;
  left = narrow ? 40 : 54;
  right = width - 12;
  const top = 31, bottom = height - 30;
  toX = w => left + (right - left) * (w - lo) / (hi - lo);
  toY = y => bottom - (bottom - top) * y;
  plot.replaceChildren();
  plot.setAttribute("viewBox", "0 0 " + width + " " + height);
  const clip = svg(svg(plot, "defs", {}), "clipPath", { id: "windowClip" });
  svg(clip, "rect", { x: left, y: top - 4, width: right - left, height: bottom - top + 4 });
  const text = (x, y, label, anchor = "middle") => svg(plot, "text", {
    x, y, fill: "#c4d6ec", "font-size": narrow ? 11 : 13, "text-anchor": anchor,
  }, label);
  for (let pct = 0; pct <= 100; pct += 25) {
    const y = toY(pct / 100);
    svg(plot, "path", { d: "M" + left + " " + y + "H" + right, stroke: "#34435b" });
    text(left - 6, y + 4, pct + "%", "end");
  }
  const intervals = narrow ? 3 : 6;
  for (let j = 0; j <= intervals; j++) {
    const w = lo + (hi - lo) * j / intervals;
    text(toX(w), bottom + 21, w.toFixed(current.decimals === 1 ? 0 : 1) + (j === intervals ? " nm" : ""),
      j === 0 ? "start" : j === intervals ? "end" : "middle");
  }
  for (const [nm, label] of current.lines) {
    const x = toX(nm);
    svg(plot, "line", { x1: x, x2: x, y1: top - 6, y2: bottom, stroke: "#68809d", "stroke-dasharray": "4 4" });
    text(x, 17, label);
  }
  const layer = svg(plot, "g", { "clip-path": "url(#windowClip)" });
  for (const { points, colour } of series) {
    const d = points.map(([x, y], j) => (j ? "L" : "M") + toX(x).toFixed(2) + " " + toY(y).toFixed(2)).join("");
    const detail = current.decimals === 3;
    svg(layer, "path", { d, stroke: colour, "stroke-width": detail ? 2.5 : 1.5, "stroke-linejoin": "round", fill: "none" });
    if (detail) for (const [x, y] of points) {
      svg(layer, "circle", { cx: toX(x), cy: toY(y), r: 2.7, stroke: "#0d182c", fill: colour });
    }
  }
  slider.style.width = (right - left + 16) + "px";
  slider.style.marginLeft = (left - 8) + "px";
  svg(plot, "g", { id: "cursor" });
  update();
}

function update() {
  const wave = slider.valueAsNumber, x = toX(wave), cursor = byId("cursor");
  const label = wave.toFixed(current.decimals) + " nm";
  byId("wave").value = label;
  cursor.replaceChildren();
  svg(cursor, "line", { x1: x, x2: x, y1: toY(1) - 3, y2: toY(0), stroke: "white", "stroke-opacity": .65 });
  const readings = [];
  for (const star of series) {
    const y = atWavelength(star.points, wave), pct = (100 * y).toFixed(1) + "%";
    byId("flux-" + star.id).textContent = pct;
    readings.push(star.name + " " + pct);
    svg(cursor, "circle", { cx: x, cy: toY(y), r: 4.6, fill: star.colour, stroke: "#071120", "stroke-width": 1.5 });
  }
  slider.setAttribute("aria-valuetext", [label, ...readings].join(", "));
}

function select(view, wave) {
  current = view;
  series = seriesFor(view);
  for (const button of byId("modes").children) button.setAttribute("aria-pressed", button.id === view.id);
  byId("question").textContent = view.question;
  byId("hint").textContent = view.hint;
  byId("take").textContent = view.result;
  byId("keys").replaceChildren();
  for (const star of series) {
    const row = document.createElement("div"), title = document.createElement("strong");
    const reading = document.createElement("output"), settings = document.createElement("small");
    title.textContent = "● " + star.name;
    reading.id = "flux-" + star.id;
    reading.setAttribute("aria-live", "off");
    settings.textContent = star.t.toLocaleString("en-CA") + " K · log g " + star.g.toFixed(1);
    row.style.color = star.colour;
    row.append(title, reading, settings);
    byId("keys").append(row);
  }
  [slider.min, slider.max] = view.range;
  slider.step = current.decimals === 1 ? "0.1" : "0.001";
  slider.value = wave;
  draw();
}

function remember() {
  const hash = "#view=" + current.id + "&nm=" + slider.value;
  if (location.hash !== hash) history.replaceState(null, "", hash);
}
function restore() {
  const { view, wave } = readView(location.hash);
  select(view, wave);
}

for (const view of views) {
  const button = document.createElement("button");
  button.id = view.id;
  button.textContent = view.label;
  button.onclick = () => { select(view, view.start); remember(); };
  byId("modes").append(button);
}
function move(event) {
  const x = event.clientX - plot.getBoundingClientRect().left;
  const [lo, hi] = current.range;
  slider.value = lo + (x - left) / (right - left) * (hi - lo);
  update();
}
plot.onpointerdown = event => { plot.setPointerCapture(event.pointerId); move(event); };
plot.onpointermove = event => { if (plot.hasPointerCapture(event.pointerId)) move(event); };
plot.onlostpointercapture = remember;
slider.oninput = update;
slider.onchange = remember;
byId("reset").onclick = () => { slider.value = current.start; update(); remember(); };
byId("download").onclick = () => {
  const link = document.createElement("a");
  link.download = "ChromaStar-Four-Stars.csv";
  link.href = URL.createObjectURL(new Blob([exportCsv()], { type: "text/csv" }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
};
window.addEventListener("hashchange", restore);
window.addEventListener("resize", draw);
byId("lab").hidden = false;
restore();
