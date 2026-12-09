import { barrier, photons, tally, sound } from "./physics.mjs";
import { fit, names, selection } from "./galaxies.mjs";
import { curves } from "./sparc.mjs";
const $ = (id) => document.getElementById(id);
function button(text, fn, id) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = text;
  b.onclick = fn;
  b.id = id;
  return b;
}
function panel() {
  const el = document.createElement("div");
  el.className = "extra-play";
  el.innerHTML = '<div class="row"></div><p class="small" role="status"></p>';
  document.querySelector(".under").before(el);
  return [el.firstChild, el.lastChild];
}

// The comparison belongs to this page only. Restore through the normal controls
// so circuit counts, challenge progress, audio and share links stay in sync.
export function compare(get, apply) {
  let saved = null;
  const box = document.createElement("section");
  box.className = "compare";
  const row = document.createElement("div");
  row.className = "row";
  const status = document.createElement("p");
  status.className = "small";
  status.setAttribute("role", "status");
  const snapshot = () => ({
    values: get().slice(),
    text: $("caption").textContent,
  });
  const show = () => {
    hold.hidden = !!saved;
    swap.hidden = clear.hidden = !saved;
    status.textContent = saved ? "Held in this tab · " + saved.text : "";
  };
  const hold = button(
    "Hold for comparison",
    () => {
      saved = snapshot();
      show();
      swap.focus({ preventScroll: true });
    },
    "hold",
  );
  const swap = button(
    "Swap setups",
    () => {
      const other = saved;
      saved = snapshot();
      apply(other.values);
      show();
      if ($("diagram").getBoundingClientRect().bottom < 0)
        $("diagram").scrollIntoView({ block: "center" });
    },
    "swap",
  );
  const clear = button(
    "Forget comparison",
    () => {
      saved = null;
      show();
      hold.focus({ preventScroll: true });
    },
    "forget",
  );
  row.append(hold, swap, clear);
  box.append(row, status);
  $("controls").after(box);
  show();
}

function listen(get, stop) {
  let ctx,
    source,
    active = "",
    generation = 0;
  const [row, msg] = panel();
  const halt = () => {
    generation++;
    if (source) {
      source.onended = null;
      source.stop();
      source.disconnect();
      source = null;
    }
    active = "";
    play.textContent = "Hear the chirp";
    msg.textContent = "";
  };
  const play = button(
    "Hear the chirp",
    async () => {
      stop();
      if (active) {
        halt();
        return;
      }
      const [a, b] = get(),
        key = ++generation;
      active = [a, b].join();
      play.textContent = "Stop sound";
      try {
        ctx ??= new AudioContext();
        await ctx.resume();
        if (key !== generation) return;
        const rate = ctx.sampleRate,
          samples = sound(a, b, rate, boost.checked ? 4 : 1);
        const buffer = ctx.createBuffer(1, samples.length, rate);
        buffer.copyToChannel(samples, 0);
        source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.onended = () => {
          if (key === generation) halt();
        };
        msg.textContent = boost.checked
          ? "Playing at four times the pitch, with the same duration."
          : "Playing the simulated frequencies in real time.";
        source.start();
      } catch {
        halt();
        msg.textContent =
          "Audio is unavailable here. Trace the pitch on the graph instead.";
      }
    },
    "listen",
  );
  const label = document.createElement("label"),
    boost = document.createElement("input");
  boost.type = "checkbox";
  boost.onchange = halt;
  label.append(boost, " Raise pitch 4× for small speakers");
  row.append(play, label);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) halt();
  });
  window.addEventListener("pagehide", halt);
  return (v) => {
    if (active && active !== v.slice(0, 2).join()) halt();
  };
}
function batches(get, stop) {
  const [row, msg] = panel();
  let total = 0,
    passed = 0,
    key = "";
  for (const n of [1, 100, 1000])
    row.append(
      button(
        n === 1 ? "Send one" : "Send " + n,
        () => {
          stop();
          const [w, e, h] = get(),
            p = barrier(e, h, w);
          for (let i = 0; i < n; i++) if (Math.random() < p) passed++;
          total += n;
          msg.textContent =
            passed.toLocaleString("en-CA") +
            " through · " +
            (total - passed).toLocaleString("en-CA") +
            " reflected · " +
            total.toLocaleString("en-CA") +
            " simulated electrons.";
        },
        "send" + n,
      ),
    );
  const clear = () => {
    total = passed = 0;
    msg.textContent =
      "Try several batches. Changing the barrier or energy starts a new count.";
  };
  row.append(button("Clear counts", clear, "clear-counts"));
  return (v) => {
    if (key !== v.join()) {
      key = v.join();
      clear();
    }
  };
}
function keys(get, apply, stop) {
  const [row, msg] = panel();
  const toggle = button(
    "Switch on Eve",
    () => {
      const [on, n, deal] = get();
      apply([1 - on, n, deal]);
    },
    "eve",
  );
  row.append(
    toggle,
    button(
      "Next batch",
      () => {
        const [on, , deal] = get();
        apply([on, 1, (deal % 999) + 1]);
      },
      "deal",
    ),
    button(
      "Compare 10,000 photons",
      () => {
        stop();
        const [on, , deal] = get(),
          { kept, errors } = tally(photons(deal, on, 10000));
        msg.textContent =
          "Same settings over 10,000 simulated photons · " +
          kept +
          " matching bases · " +
          errors +
          " disagreements (" +
          ((100 * errors) / kept).toFixed(1) +
          "% of retained bits).";
      },
      "many",
    ),
  );
  let key = "";
  return ([on, , deal]) => {
    toggle.textContent = on ? "Switch off Eve" : "Switch on Eve";
    const k = [on, deal].join();
    if (k !== key) {
      key = k;
      msg.textContent =
        "Keep the batch number and toggle Eve to compare the same choices by Alice and Bob.";
    }
  };
}
function galaxies(get, apply) {
  const dropdown = document.createElement("select");
  dropdown.id = "galaxies";
  names.forEach((n, i) => dropdown.add(new Option(n, String(i))));
  const slider = $("k0"),
    box = slider.closest(".knob");
  box.querySelector(".adjust").hidden = true;
  box.querySelector("label").htmlFor = dropdown.id;
  box.append(dropdown);
  $("o0").hidden = true;
  dropdown.onchange = () => apply([+dropdown.value, ...get().slice(1)]);
  const inspect = $("k4"),
    where = inspect.closest(".knob");
  // Step to neighbouring measurements even when radii are very unevenly spaced.
  for (const [i, b] of [...where.querySelectorAll("button")].entries()) {
    b.setAttribute(
      "aria-label",
      i ? "Next measurement" : "Previous measurement",
    );
    b.onclick = () => {
      const v = get(),
        rows = curves[names[v[0]]],
        at = rows.indexOf(selection(v[0], v[4]));
      const next =
        rows[Math.max(0, Math.min(rows.length - 1, at + (i ? 1 : -1)))];
      apply([...v.slice(0, 4), +((100 * next[0]) / rows.at(-1)[0]).toFixed(3)]);
    };
  }
  const [row, msg] = panel();
  row.append(
    button(
      "Find a closer curve",
      () => {
        const v = fit(get());
        if (v) {
          apply(v);
          msg.textContent =
            "Best match on this slider grid for the chosen stellar mass. Try changing the mass and fitting again.";
        } else
          msg.textContent =
            "No complete curve on this grid. Try a different stellar mass.";
      },
      "fit",
    ),
    button(
      "Remove halo",
      () => {
        const v = get().slice();
        v[1] = 0;
        apply(v);
      },
      "no-halo",
    ),
  );
  const note = document.createElement("p");
  note.className = "small credit";
  note.innerHTML =
    'Adapted from <a href="https://zenodo.org/records/16284118">SPARC Table 2</a> · Lelli, McGaugh &amp; Schombert (2016) · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. CoolCode calculated the curves.';
  const detail = document.createElement("details");
  detail.innerHTML =
    '<summary>Check this measurement</summary><p class="small" id="source-row"></p><p class="small"><a id="point-link">Link to this point and model</a> · <a href="https://astroweb.cwru.edu/SPARC/MassModels_Lelli2016c.mrt">Original SPARC table (text)</a></p>';
  row.parentElement.append(note, detail);
  return (v) => {
    dropdown.value = v[0];
    msg.textContent = "";
    const [radius, obs, error, gas, disk, bulge] = selection(v[0], v[4]);
    const r = radius.toFixed(2) + " kpc";
    $("source-row").textContent =
      "Find ID " +
      names[v[0]] +
      " and R " +
      r +
      " in Table 2. Speeds in km/s · Vobs " +
      obs +
      " ± " +
      error +
      ", Vgas " +
      gas +
      ", Vdisk " +
      disk +
      ", Vbul " +
      bulge +
      ". The table gives stellar contributions at unit mass-to-light ratio. See the assumptions below for the conversion.";
    $("point-link").href = "#v=" + v.join(",");
    $("o4").textContent = r;
    inspect.setAttribute("aria-valuetext", r);
  };
}
export function instruments(slug, get, apply, stop) {
  compare(get, apply);
  $("jump-controls").onclick = () => {
    const control = $("controls").querySelector(
      "select, .choice-row button, .adjust:not([hidden]) input",
    );
    if (control) {
      control.focus({ preventScroll: true });
      control.scrollIntoView({ block: "center" });
    }
  };
  switch (slug) {
    case "chirp":
      return listen(get, stop);
    case "tunnelling":
      return batches(get, stop);
    case "galaxy-rotation":
      return galaxies(get, apply);
    case "bb84":
      return keys(get, apply, stop);
    default:
      return () => {};
  }
}
