import "./quiz.mjs";
import { walks } from "./walkthroughs.mjs";
import { walkthrough } from "./guide.mjs";
import { instruments } from "./play.mjs";
import { correction, parity, repairForSyndrome, presets } from "./quantum.mjs";
import { composer } from "./composer.mjs";
import { challenges } from "./challenges.mjs";
import { demos, badge, state, axisValue } from "./model.mjs";
const $ = (id) => document.getElementById(id),
  base = new URL(document.body.dataset.base, location.href);
const d = demos.find((x) => x.slug === document.body.dataset.start) || demos[0],
  url = (slug) => new URL(slug + "/", base).href,
  key = "coolcode:sciencearcade:favourites";
let saved = new Set(),
  values = state(d, new URLSearchParams(location.hash.slice(1)).get("v")),
  timer = null,
  tick = 0;
function readSaved() {
  try {
    saved = new Set(JSON.parse(localStorage.getItem(key) || "[]"));
  } catch {}
}
readSaved();
window.addEventListener("pageshow", () => { readSaved(); filter(); });
window.addEventListener("storage", event => {
  if (event.key === key) { readSaved(); filter(); }
});
const anchor = (title, target) => {
  let a = document.createElement("a");
  a.textContent = title;
  a.href = target;
  return a;
};
if (!$("quick").children.length) {
  for (const slug of [
    "tunnelling",
    "starflight",
    "chirp",
    "galaxy-rotation",
    "bb84",
    "quantum-computer",
  ]) {
    const item = demos.find((x) => x.slug === slug);
    const a = anchor(item.short, url(slug));
    if (slug === d.slug) a.setAttribute("aria-current", "page");
    $("quick").append(a);
  }
  $("quick").append(anchor("Browse all ↓", "#shelf"));
}
$("subject").textContent = d.field;
$("status").innerHTML = badge(d.kind);
$("daily").href = url(
  demos[Math.floor(Date.now() / 86400000) % demos.length].slug,
);
$("next").href = url(demos[(demos.indexOf(d) + 1) % demos.length].slug);
$("shuffle").onclick = () => {
  let bag = [];
  try {
    bag = JSON.parse(
      sessionStorage.getItem("coolcode:sciencearcade:bag") || "[]",
    );
  } catch {}
  let eligible = demos.filter((x) => x !== d && !bag.includes(x.slug));
  if (!eligible.length) {
    bag = [d.slug];
    eligible = demos.filter((x) => x !== d);
  }
  const pick = eligible[Math.floor(Math.random() * eligible.length)];
  try {
    sessionStorage.setItem(
      "coolcode:sciencearcade:bag",
      JSON.stringify([...bag, d.slug, pick.slug]),
    );
  } catch {}
  location.href = url(pick.slug);
};
const [which, start, end, steps, action] = d.sweep;
function stop() {
  clearInterval(timer);
  timer = null;
  $("run").textContent = tick ? "Resume" : action;
}
function resetRun() {
  tick = 0;
  stop();
}
function clearAnswer() {
  $("result").textContent = "";
  for (const b of $("answers").children)
    b.setAttribute("aria-pressed", "false");
}
$("pin").onclick = () => {
  const pin = $("pin").getAttribute("aria-pressed") !== "true";
  $("pin").setAttribute("aria-pressed", String(pin));
  $("pin").textContent = pin ? "Unpin diagram" : "Pin diagram";
  $("play").classList.toggle("unpinned", !pin);
};
const challenge = challenges[d.slug];
let won = false;
if (challenge) {
  $("challenge").hidden = false;
  $("goal").textContent = challenge.prompt;
  $("clue").textContent = challenge.hint;
  $("hint").onclick = () => {
    $("clue").hidden = !$("clue").hidden;
    $("hint").setAttribute("aria-expanded", String(!$("clue").hidden));
    $("hint").textContent = $("clue").hidden ? "Hint" : "Hide hint";
  };
  $("solve").onclick = () => {
    apply(challenge.example);
    $("play").scrollIntoView({ block: "start" });
  };
  $("another").href = $("next").href;
}
let updateCircuit = null;
const controls =
  d.slug === "quantum-computer" ? d.controls.slice(0, 1) : d.controls;
function paint() {
  $("message").replaceChildren();
  document.getElementById("share-url")?.remove();
  controls.forEach((c, i) => {
    for (const b of document.querySelectorAll("#choices" + i + " button"))
      b.setAttribute("aria-pressed", String(Number(b.value) === values[i]));
    $("k" + i).value = values[i];
    $("o" + i).textContent = c[5](values[i]);
    $("k" + i).setAttribute("aria-valuetext", c[5](values[i]));
  });
  const [pic, summary, legend] = d.draw(values, updateCircuit?.(values));
  $("diagram").innerHTML = pic;
  $("caption").innerHTML = summary;
  $("legend").textContent = legend;
  updateExtras(values);
  showStep(values);
  if (challenge) {
    const result = challenge.measure(values);
    $("reading").textContent =
      (result.won ? "✓ Target reached · " : "") + result.reading;
    $("challenge").classList.toggle("won", result.won);
    $("board-win").hidden = !result.won;
    $("another").hidden = !result.won;
    if (won !== result.won)
      $("success").textContent = result.won
        ? "Target reached. " + result.reading
        : "Try again.";
    won = result.won;
  }
}
function apply(v) {
  resetRun();
  clearAnswer();
  values = v.slice();
  paint();
}
if (d.examples) {
  const group = document.createElement("div");
  group.className = "examples row";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "Try other settings");
  for (const [label, ...v] of d.examples) {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = () => apply(v);
    group.append(b);
  }
  $("controls").after(group);
}
controls.forEach(([name, min, max, step], i) => {
  const box = document.createElement("div");
  box.className = "knob";
  box.innerHTML =
    '<label for="k' +
    i +
    '">' +
    name +
    ' <output id="o' +
    i +
    '" for="k' +
    i +
    '"></output></label><input type="range" id="k' +
    i +
    '" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '">';
  $("controls").append(box);
  const slider = $("k" + i);
  const strip = document.createElement("div");
  strip.className = "adjust";
  box.append(strip);
  for (const sign of [-1, 1]) {
    const b = document.createElement("button");
    b.textContent = sign === 1 ? "+" : "−";
    b.setAttribute(
      "aria-label",
      (sign === 1 ? "Increase " : "Decrease ") + name + " one step",
    );
    b.onclick = () => {
      sign === 1 ? slider.stepUp() : slider.stepDown();
      slider.dispatchEvent(new Event("input"));
    };
    strip.append(b);
    if (sign === -1) strip.append(slider);
  }
  if (
    (d.slug === "bb84" && i === 0) ||
    (d.slug === "teleportation" && i >= 2) ||
    (d.slug === "error-correction" && i <= 1)
  ) {
    strip.hidden = true;
    const choices = document.createElement("div");
    choices.id = "choices" + i;
    choices.className = "choice-row";
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-label", name);
    for (let v = min; v <= max; v += step) {
      const b = document.createElement("button");
      b.textContent = controls[i][5](v);
      b.value = String(v);
      b.onclick = () => {
        slider.value = v;
        slider.dispatchEvent(new Event("input"));
      };
      choices.append(b);
    }
    box.append(choices);
  }
  $("k" + i).oninput = (e) => {
    resetRun();
    clearAnswer();
    values[i] = +e.target.value;
    paint();
  };
});
const showStep = walkthrough(d, apply);
const updateExtras = instruments(d.slug, () => values, apply, resetRun);
if (d.slug === "quantum-computer")
  updateCircuit = composer(() => values, apply, resetRun, paint);
if (d.slug === "error-correction") {
  const b = document.createElement("button");
  b.textContent = "Let the two checks choose the repair";
  b.onclick = () =>
    apply([
      values[0],
      correction.indexOf(repairForSyndrome[parity(values[0])]),
      values[2],
    ]);
  $("choices1").after(b);
}
if (d.slug === "teleportation") {
  const b = document.createElement("button");
  b.textContent = "Draw a random message";
  b.onclick = () =>
    apply([values[0], values[1], Math.floor(4 * Math.random()), 0]);
  $("choices2").after(b);
}
if (d.slug === "grover") {
  const link = anchor(
    "Step through a four-item search gate by gate →",
    url("quantum-computer") + "#v=" + presets["Search for 11"].join(","),
  );
  link.className = "circuit-link";
  $("controls").after(link);
}
if (d.drag) {
  const svg = $("diagram"),
    spec = d.drag;
  const help = document.createElement("div");
  help.className = "drag-help";
  help.textContent = spec.prompt;
  svg.after(help);
  svg.classList.add("draggable");
  let active = null;
  const xOf = (e) =>
    new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.getScreenCTM().inverse(),
    ).x;
  const choose = (e) => {
    const slider = $("k" + spec.control);
    slider.value = axisValue(d, xOf(e));
    slider.dispatchEvent(new Event("input"));
  };
  svg.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    const x = xOf(e);
    if (spec.region && (x < spec.region[0] || x > spec.region[1])) return;
    active = { id: e.pointerId, x: e.clientX };
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener("pointermove", (e) => {
    if (active?.id === e.pointerId && Math.abs(e.clientX - active.x) > 3)
      choose(e);
  });
  svg.addEventListener("pointerup", (e) => {
    if (active?.id === e.pointerId) choose(e);
    active = null;
  });
  svg.addEventListener("lostpointercapture", () => {
    active = null;
  });
}
$("run").onclick = () => {
  if (timer) {
    stop();
    return;
  }
  clearAnswer();
  $("run").textContent = "Pause";
  const last = updateCircuit ? values.slice(1).filter(Boolean).length : steps;
  const advance = () => {
    let [, min, , step] = d.controls[which];
    values[which] = +(
      min +
      step * Math.round((start + ((end - start) * tick) / steps - min) / step)
    ).toFixed(8);
    paint();
    if (tick++ >= last) resetRun();
  };
  if (d.slug === "polarizers") values[0] = 1;
  timer = setInterval(advance, d.delay || (updateCircuit ? 720 : 55));
  advance();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
$("preset").textContent = d.preset[0];
$("preset").onclick = () => apply(d.preset.slice(1));
$("reset").onclick = () => apply(state(d));
$("question").textContent = d.question;
d.answers.forEach((a, i) => {
  let b = document.createElement("button");
  b.textContent = a;
  b.setAttribute("aria-pressed", "false");
  b.onclick = () => {
    apply(d.preset.slice(1));
    b.setAttribute("aria-pressed", "true");
    $("result").textContent =
      (i === d.correct
        ? "Exactly. "
        : "The answer is “" + d.answers[d.correct] + "”. ") + d.answer;
  };
  $("answers").append(b);
});
$("share").onclick = async () => {
  let target = url(d.slug) + "#v=" + values.join(",");
  try {
    await navigator.clipboard.writeText(target);
    $("message").textContent = "Setup link copied.";
  } catch {
    let input = $("share-url") || document.createElement("input");
    input.id = "share-url";
    input.readOnly = true;
    input.value = target;
    input.setAttribute("aria-label", "Copy this setup link");
    $("message").append(input);
    input.select();
  }
};
// The laboratory exhibits share search and favourites. Guided challenges
// still use their own controls, checkpoints and daily sequence.
const laboratoryCards = Array.from(document.querySelectorAll("#cards [data-lab]"), card => ({
  slug: "lab-" + card.dataset.lab,
  title: card.querySelector("h3").textContent,
  short: card.dataset.instrument,
  tags: card.dataset.lab,
  field: "Canadian labs",
  kind: "Teaching model",
  hook: "Simulated measurement",
}));
const astronomyCards = Array.from(document.querySelectorAll("#cards [data-sky]"), card => {
  const slug = card.dataset.sky;
  const save = card.querySelector("button");
  save.onclick = () => toggleFavourite(slug);
  save.hidden = false;
  return {
    slug, save, title: card.querySelector("h3").textContent,
    short: card.querySelector(".mini").textContent,
    tags: card.dataset.terms, field: "Astronomy", kind: "Published measurements",
    hook: "",
  };
});
const shelf = [...demos, ...laboratoryCards, ...astronomyCards];
function filter() {
  $("save").textContent = saved.has(d.slug) ? "★ Saved" : "☆ Save favourite";
  $("save").setAttribute("aria-pressed", String(saved.has(d.slug)));
  for (const {slug, save, short} of astronomyCards) {
    save.textContent = saved.has(slug) ? "★ Saved" : "☆ Save favourite";
    save.setAttribute("aria-pressed", String(saved.has(slug)));
    save.setAttribute("aria-label", save.textContent + " · " + short);
  }
  const fold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const words = fold($("find").value).trim().split(/\s+/);
  let count = 0;
  shelf.forEach((x) => {
    const show =
      (!$("field").value || x.field === $("field").value) &&
      (!$("kind").value || x.kind === $("kind").value) &&
      ($("saved").getAttribute("aria-pressed") !== "true" ||
        saved.has(x.slug)) &&
      words.every((w) =>
        [
          x.title,
          x.short,
          x.field,
          x.tags,
          x.hook,
          x.kind,
          $("card-" + x.slug).dataset.canada || "",
        ]
          .map(fold)
          .join(" ")
          .includes(w),
      );
    $("card-" + x.slug).hidden = !show;
    if (show) count++;
  });
  $("count").textContent =
    count +
    " of " +
    shelf.length +
    " experiments" +
    (count ? "" : " · Try clearing the filters.");
}
$("save").onclick = () => toggleFavourite(d.slug);
function toggleFavourite(slug) {
  saved.has(slug) ? saved.delete(slug) : saved.add(slug);
  try {
    localStorage.setItem(key, JSON.stringify([...saved]));
  } catch {
    $("message").textContent = "Favourites are available only in this tab.";
  }
  filter();
}
for (const id of ["field", "kind"])
  for (const v of [...new Set(shelf.map((x) => x[id]))].sort())
    $(id).add(new Option(v, v));
for (const id of ["find", "field", "kind"]) $(id).oninput = filter;
$("labs").onclick = () => {
  $("find").value = $("kind").value = "";
  $("field").value = "Canadian labs";
  $("saved").setAttribute("aria-pressed", "false");
  filter();
  $("cards").querySelector("[data-lab]")?.focus();
};
$("saved").onclick = () => {
  $("saved").setAttribute(
    "aria-pressed",
    String($("saved").getAttribute("aria-pressed") !== "true"),
  );
  filter();
};
$("clear").onclick = () => {
  for (const id of ["find", "field", "kind"]) $(id).value = "";
  $("saved").setAttribute("aria-pressed", "false");
  filter();
};
document.querySelector(".setup")?.addEventListener("click", (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const hash = event.currentTarget.hash;
  // Reapply even when the address already contains this setup and the sliders moved.
  if (event.currentTarget.pathname === location.pathname) {
    event.preventDefault();
    if (location.hash !== hash) history.pushState(null, "", hash);
    apply(state(d, new URLSearchParams(hash.slice(1)).get("v")));
    $("title").tabIndex = -1;
    $("title").focus();
    $("play").scrollIntoView();
  }
});
addEventListener("hashchange", () => {
  if (location.hash.startsWith("#v="))
    apply(state(d, new URLSearchParams(location.hash.slice(1)).get("v")));
});
if (!location.hash.startsWith("#v=") && walks[d.slug][1][1])
  values = walks[d.slug][1][1].slice();
paint();
filter();
resetRun();
