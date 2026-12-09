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
    apply(scenes[i].v);
    if (
      narrow.matches &&
      document.querySelector(".visual").getBoundingClientRect().bottom <= 0
    )
      document.querySelector(".visual").scrollIntoView({ block: "start" });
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
