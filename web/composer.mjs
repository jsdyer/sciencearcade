import {
  bits,
  code,
  evolve,
  gates,
  limit,
  probabilities,
  program,
  presets,
  phaseCircuit,
  sample,
  wires,
} from "./quantum.mjs";
const $ = (id) => document.getElementById(id);
function button(label, action) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = action;
  return b;
}
const guides = {
  H: "Hadamard splits a definite bit into two possibilities. Apply H again to recombine them.",
  X: "X swaps zero and one.",
  Z: "Z reverses the sign of the one part. Follow with H to see how phase affects the odds.",
  S: "S turns the phase of the one part by a quarter turn.",
  T: "T turns the phase of the one part by an eighth of a turn.",
  Y: "Y swaps zero and one with opposite quarter turns of phase.",
  CX: "Controlled X flips the target only on branches where the control is one.",
  CZ: "Controlled Z reverses the sign only on branches where both bits are one.",
  SWAP: "Swap exchanges the states of the two wires.",
};
export function composer(get, apply, stop, redraw) {
  const panel = document.createElement("section");
  panel.className = "composer";
  panel.innerHTML = `<div class="eyebrow">Build a circuit</div>
 <p>Read the wires from top to bottom as A, B, C. Add a gate after the selected step. Tap any column to see the result there.</p>
 <div class="wire-scroll" tabindex="0" aria-label="Circuit steps, scroll horizontally for longer circuits"><div id="wire"></div></div>
 <div class="row edit"><button id="remove">Remove selected</button><button id="empty">Clear circuit</button><span id="room"></span></div>
 <div class="row"><label>Target <select id="target"></select></label><label>Control or partner <select id="control"></select></label></div>
 <p class="small">One wire · apply a gate to the target</p><div class="row gates" id="one"></div>
 <p class="small">Two wires · the arrow points to the target</p><div class="row gates" id="two"></div>
 <p id="gate-help" class="small" role="status"></p>
 <label>Load an example <select id="recipes"><option value="">Choose a circuit…</option></select></label>
 <details><summary>What do the gates do?</summary><div id="gate-list"></div></details>`;
  $("controls").after(panel);
  const shots = document.createElement("div");
  shots.className = "shots";
  shots.innerHTML = `<div class="row" id="measure"><b>Measure</b></div><p class="small" id="last-shot" role="status"></p>
 <details><summary>Exact state and measured counts</summary><table><thead><tr><th>ABC</th><th>Amplitude</th><th>Chance</th><th>Count</th></tr></thead><tbody id="state-rows"></tbody></table></details>`;
  document.querySelector(".under").before(shots);
  const guide = document.createElement("div");
  guide.className = "first-steps";
  guide.innerHTML =
    '<p id="instruction"></p><button class="primary" id="guided"></button>';
  const compare = document.createElement("section");
  compare.className = "first-steps";
  compare.innerHTML = `<div class="eyebrow">Can you tell them apart?</div>
  <p id="phase-result" role="status"></p>
  <div class="row"><button id="phase-switch"></button><button id="phase-read" class="primary"></button>
  <button id="phase-sample">Measure 100 times</button></div>`;
  $("challenge").before(guide, compare);
  const comparisons = [false, true].flatMap((opposite) =>
    [false, true].map((decode) => ({
      opposite,
      decode,
      key: phaseCircuit(opposite, decode).join(),
    })),
  );
  $("phase-sample").onclick = () =>
    $("measure").querySelectorAll("button")[1].click();
  function showComparison(v) {
    const match = comparisons.find((c) => c.key === v.join());
    compare.hidden = !match;
    if (!match) return;
    const { opposite, decode } = match;
    $("phase-result").textContent = decode
      ? "The last three gates undo the linking and recombine the possibilities. " +
        (opposite
          ? "Opposite phases give 100 every time."
          : "Matching phases give 000 every time.") +
        " Switch the starting phases and watch the first bit change."
      : (opposite
          ? "The phase arrows point opposite ways."
          : "The phase arrows point the same way.") +
        " Switch between the two states. Both give the same 50/50 odds. Can three more gates turn that hidden difference into a bit you can measure?";
    $("phase-switch").textContent = opposite
      ? "Match the phases"
      : "Reverse one phase";
    $("phase-read").textContent = decode
      ? "Remove the last three gates"
      : "Reveal with three gates";
    $("phase-switch").onclick = () => edit(phaseCircuit(!opposite, decode));
    $("phase-read").onclick = () => edit(phaseCircuit(opposite, !decode));
  }
  const counts = Array(8).fill(0);
  let key = "",
    scroll = false;
  function clear() {
    counts.fill(0);
    $("last-shot").textContent =
      "Each shot starts again from 000 and runs to the selected step.";
  }
  for (const n of [1, 100, 1000])
    $("measure").append(
      button(n === 1 ? "1 shot" : n + " shots", () => {
        stop();
        const added = sample(probabilities(evolve(get())), n);
        added.forEach((v, i) => (counts[i] += v));
        $("last-shot").textContent =
          n === 1
            ? "You measured " + bits(added.indexOf(1)) + ". Try again."
            : "This batch · " +
              added
                .map((v, i) => (v ? bits(i) + " × " + v : ""))
                .filter(Boolean)
                .join(" · ");
        redraw();
      }),
    );
  $("measure").append(
    button("Clear counts", () => {
      clear();
      redraw();
    }),
  );
  const target = $("target"),
    control = $("control");
  for (const w of wires) {
    target.add(new Option(w, w));
    control.add(new Option(w, w));
  }
  target.value = "B";
  control.value = "A";
  function pair(changed) {
    if (control.value === target.value) {
      (changed === target ? control : target).value = wires.find(
        (w) => w !== changed.value,
      );
    }
    for (const b of $("two").children) {
      const name = b.dataset.gate;
      b.textContent =
        name +
        " " +
        control.value +
        (name === "SWAP" ? "↔" : "→") +
        target.value;
    }
  }
  target.onchange = () => pair(target);
  control.onchange = () => pair(control);
  function edit(v) {
    scroll = true;
    apply(v);
  }
  for (const [name, tip] of Object.entries(guides)) {
    const p = document.createElement("p");
    p.textContent = name + " · " + tip;
    $("gate-list").append(p);
    const both = ["CX", "CZ", "SWAP"].includes(name);
    const b = button(name, () => {
      const [step, ...rest] = get(),
        ids = rest.filter(Boolean);
      const id = code(both ? b.textContent : name + " " + target.value);
      if (id <= 0 || ids.length >= limit) return;
      ids.splice(step, 0, id);
      edit(program(ids, step + 1));
      $("gate-help").textContent = "Added " + gates[id].label + ". " + tip;
    });
    b.dataset.gate = name;
    b.title = tip;
    $(both ? "two" : "one").append(b);
  }
  pair(target);
  $("empty").onclick = () => {
    edit(program([]));
    target.value = "A";
    control.value = "B";
    pair(target);
    $("gate-help").textContent =
      "Start with H on A to make two equally likely results.";
  };
  $("remove").onclick = () => {
    const [step, ...rest] = get();
    if (!step) return;
    rest.splice(step - 1, 1);
    edit(program(rest, step - 1));
    $("gate-help").textContent = "Gate removed.";
  };
  for (const name of Object.keys(presets))
    $("recipes").add(new Option(name, name));
  $("recipes").onchange = () => {
    const name = $("recipes").value;
    if (!name) return;
    edit(presets[name]);
    $("recipes").value = "";
    $("gate-help").textContent =
      {
        "Same counts, opposite phase":
          "Both 000 and 111 still have a 50% chance. Notice the opposite phase arrows and the change in the target match. Step back one gate to compare.",
        "Phase trick":
          "Step back to gate two. Z changes a phase without changing the odds. The last H turns that invisible difference into a certain 100.",
        "Undo a split":
          "The second H recombines the two possibilities. Step back one gate to see the split.",
        "Search for 11":
          "Read A and B as the answer. C stays zero. Stop at gate three to see the marked phase, then watch 110 become certain.",
      }[name] ||
      name + " loaded. Replay it or select a column to inspect each step.";
  };
  function drawWires(v) {
    $("gate-help").textContent = "";
    const [step, ...rest] = v,
      ids = rest.filter(Boolean),
      strip = $("wire");
    const first = v.join() === presets["First qubit"].join(),
      second = v.join() === presets["Entangled pair"].join();
    showComparison(v);
    guide.hidden = !(first || second);
    $("instruction").textContent = first
      ? "Read 100 as A = 1, B = 0, C = 0. Right now only A varies. Make B flip whenever A is 1."
      : "A and B now agree. Link C to B, then measure 100 times and see which two rows fill up.";
    $("guided").textContent = first
      ? "Link A to B · add CX"
      : "Link B to C · add CX";
    $("guided").onclick = () => {
      edit(first ? presets["Entangled pair"] : presets["Three linked"]);
      if (second) $("phase-switch").focus({ preventScroll: true });
    };

    const focus = strip.contains(document.activeElement)
      ? Number(document.activeElement.dataset.i)
      : null;
    strip.replaceChildren();
    [0, ...ids].forEach((id, i) => {
      const g = gates[id],
        b = button("", () => edit(program(ids, i)));
      b.dataset.i = i;
      b.setAttribute(
        "aria-label",
        i ? "After gate " + i + ", " + g.label : "Start at 000",
      );
      b.setAttribute("aria-pressed", String(step === i));
      b.title = b.getAttribute("aria-label");
      const head = document.createElement("small");
      head.textContent = i || "Start";
      b.append(head);
      for (let w = 0; w < 3; w++) {
        const cell = document.createElement("span"),
          mark = document.createElement("b");
        if (!i) mark.textContent = wires[w] + " 0";
        else if (g.control === w)
          mark.textContent = g.name === "SWAP" ? "×" : "●";
        else if (g.target === w)
          mark.textContent = { CX: "X", CZ: "Z", SWAP: "×" }[g.name] || g.name;
        if (
          g.control !== undefined &&
          w >= Math.min(g.control, g.target) &&
          w < Math.max(g.control, g.target)
        )
          cell.className = "vertical";
        if (mark.textContent) cell.append(mark);
        b.append(cell);
      }
      strip.append(b);
    });
    if (focus !== null)
      strip.children[Math.min(focus, ids.length)].focus({
        preventScroll: true,
      });
    if (scroll || ids.length > 5) {
      const b = strip.children[step];
      strip.parentElement.scrollLeft =
        b.offsetLeft - strip.parentElement.clientWidth / 2;
      scroll = false;
    }
    $("remove").disabled = !step;
    $("room").textContent =
      ids.length +
      " / " +
      limit +
      " gates" +
      (ids.length === limit ? " · Remove a gate to add another." : "");
    for (const b of panel.querySelectorAll(".gates button"))
      b.disabled = ids.length >= limit;
    $("k0").max = ids.length;
    $("k0").value = step;
    $("run").disabled = !ids.length;
  }
  return (v) => {
    const k = v.join(",");
    if (k !== key) {
      key = k;
      clear();
      drawWires(v);
    }
    const s = evolve(v),
      p = probabilities(s),
      f = (n) => (Math.abs(n) < 0.00005 ? 0 : n).toFixed(4);
    $("state-rows").innerHTML = s
      .map(
        ([r, im], i) =>
          "<tr><th>" +
          bits(i) +
          "</th><td>" +
          f(r) +
          (im < -0.00005 ? " − " : " + ") +
          f(Math.abs(im)) +
          "i</td><td>" +
          (p[i] * 100).toFixed(2) +
          "%</td><td>" +
          counts[i] +
          "</td></tr>",
      )
      .join("");
    return counts;
  };
}
