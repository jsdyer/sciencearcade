import { readings } from "./readings.mjs";
import { checks, checkpoint } from "./checkpoints.mjs";
import { basics } from "./basics.mjs";
import { walks } from "./walkthroughs.mjs";
import { state } from "./model.mjs";

export function walkthrough(d, apply) {
  const steps = walks[d.slug];
  if (!steps) return () => {};
  const $ = (id) => document.getElementById(id);
  const box = document.createElement("section");
  box.className = "walk";
  box.setAttribute("aria-label", "Try it in three steps");
  box.innerHTML =
    '<div class="split"><strong id="walk-count"></strong><button id="walk-hide" aria-expanded="true" aria-controls="walk-main">Hide guide</button></div><div id="walk-main"><p id="walk-text" role="status"></p><div class="row"><button id="walk-prev">Back</button><button id="walk-next" class="primary"></button><button id="walk-try" hidden></button></div><p id="walk-result" hidden></p><details><summary>What do those words mean?</summary><p id="walk-words"></p></details></div>';
  const [question, lesson] = basics[d.slug];
  const visual = document.querySelector(".visual");
  const plain = document.createElement("p");
  plain.id = "plain-reading";
  plain.setAttribute("aria-live", "polite");
  const choices = document.createElement("div");
  choices.className = "compare-steps";
  choices.setAttribute("role", "group");
  choices.setAttribute(
    "aria-label",
    "Compare any two steps by switching between them",
  );
  const watch = document.createElement("p");
  watch.id = "watch-first";
  watch.textContent = checks[d.slug][0];
  visual.prepend(watch);
  visual.append(plain, choices);
  function describePicture() {
    $("diagram").setAttribute(
      "aria-labelledby",
      $("play").classList.contains("simple") && !plain.hidden
        ? "watch-first plain-reading walk-text"
        : "caption legend",
    );
  }
  const originalTitle = $("title").textContent;
  const end = document.createElement("section");
  end.id = "takeaway";
  end.setAttribute("aria-live", "polite");
  box.querySelector("#walk-result").after(end);
  const mode = document.createElement("button");
  mode.type = "button";
  mode.id = "more-controls";
  box.append(mode);
  function setFull(full) {
    $("play").classList.toggle("simple", !full);
    describePicture();
    $("title").textContent = full ? originalTitle : question;
    mode.setAttribute("aria-expanded", String(full));
    mode.textContent = full
      ? "Back to the simple view"
      : "Try the controls yourself";
  }
  mode.onclick = () => setFull($("play").classList.contains("simple"));
  setFull(location.hash.startsWith("#v="));
  addEventListener("hashchange", () => {
    if (location.hash.startsWith("#v=")) setFull(true);
  });
  const narrow = matchMedia("(max-width:880px)");
  function place() {
    if (narrow.matches) document.querySelector(".visual").after(box);
    else $("challenge").parentElement.prepend(box);
  }
  place();
  narrow.addEventListener("change", place);
  $("walk-words").textContent = steps[4];
  const next = $("walk-next"),
    back = $("walk-prev"),
    toggle = $("walk-hide"),
    extra = $("walk-try");
  const scenes = steps
    .slice(1, 4)
    .map(([label, v, text]) => ({ label, v: v || state(d), text }));
  const action = {
    "quantum-computer": ["Measure 100 times", "#measure button:nth-of-type(2)"],
    tunnelling: ["Send 100 electrons", "#send100"],
    chirp: ["Play or stop sound", "#listen"],
    bb84: ["Compare 10,000", "#many"],
  }[d.slug];
  if (action) {
    extra.hidden = false;
    extra.textContent = action[0];
    const output = $("walk-result");
    let observer;
    extra.onclick = () => {
      const source =
        $("last-shot") || document.querySelector(".extra-play [role=status]");
      const mirror = () => {
        output.textContent = source.textContent;
        output.hidden = !output.textContent;
      };
      if (!observer) {
        // The original result already announces changes to screen readers.
        observer = new MutationObserver(mirror);
        observer.observe(source, {
          childList: true,
          characterData: true,
          subtree: true,
        });
      }
      document.querySelector(action[1]).click();
      mirror();
    };
  }
  toggle.onclick = () => {
    const hidden = ($("walk-main").hidden = !$("walk-main").hidden);
    toggle.textContent = hidden ? "Show guide" : "Hide guide";
    toggle.setAttribute("aria-expanded", String(!hidden));
  };
  let current, previousSettings;
  function jump(i) {
    previousSettings = undefined;
    apply(scenes[i].v);
    if (
      narrow.matches &&
      document.querySelector(".visual").getBoundingClientRect().bottom <= 0
    )
      document.querySelector(".visual").scrollIntoView({ block: "start" });
  }
  for (const [i, scene] of scenes.entries()) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Step " + (i + 1);
    button.title = scene.label;
    button.setAttribute("aria-label", "Step " + (i + 1) + " · " + scene.label);
    button.onclick = () => jump(i);
    choices.append(button);
  }
  next.onclick = () => jump((current + 1) % 3);
  back.onclick = () => {
    jump(current - 1);
    if (back.hidden) next.focus({ preventScroll: true });
  };
  return (v) => {
    const settings = v.join();
    if (settings === previousSettings) return;
    previousSettings = settings;
    const match = scenes.findIndex((s) => s.v.join() === settings);
    // Always offer the beginning when a bookmark happens to match a later stop.
    const i = current === undefined && match > 0 ? -1 : match;
    if (i === current) return;
    current = i;
    plain.hidden = i < 0;
    plain.textContent = readings[d.slug][i] || "";
    for (const [j, button] of Array.from(choices.children).entries())
      button.setAttribute("aria-pressed", String(j === i));
    describePicture();
    end.replaceChildren();
    if (i === 2) {
      const title = document.createElement("strong");
      title.textContent = "What you just saw";
      const body = document.createElement("p");
      body.textContent = lesson;
      end.append(title, body, checkpoint(d.slug));
    }
    $("walk-count").textContent =
      i < 0
        ? "Try it in three steps"
        : "Step " + (i + 1) + " of 3 · " + scenes[i].label;
    $("walk-text").textContent =
      i < 0
        ? "Start with “" +
          scenes[0].label +
          "”. The buttons change the picture for you and explain what to look for. You can go back and compare at any point."
        : scenes[i].text;
    back.hidden = i < 1;
    next.textContent =
      i < 0
        ? "Start with step 1 →"
        : i === 2
          ? "Try again from the start"
          : scenes[i + 1].label + " →";
  };
}
