import {
  bell,
  light,
  orbit,
  depth,
  changed,
  hawkingK,
  backgroundK,
  transmission,
  shortest,
  terrain,
  circleTerms,
  random,
  fmt,
} from "./model.mjs";

// Each live reading has an acceptance test on the value displayed to the player.
function goal(prompt, hint, example, read, accept, unit = "", digits = 1) {
  return {
    prompt,
    hint,
    example,
    measure(values) {
      const raw = read(values);
      if (raw === null)
        return {
          won: false,
          reading: "Separate the starts by a small amount.",
        };
      const score = Number(raw.toFixed(digits));
      return { won: accept(score), reading: fmt(score, digits) + unit };
    },
  };
}
const near =
  (target, tolerance = 0) =>
  (n) =>
    Math.abs(n - target) <= tolerance + 1e-9;
import {
  presets,
  evolve,
  ghzChance,
  correction,
  transfer,
  groverChance,
  bestRound,
} from "./quantum.mjs";
export const challenges = {
  "quantum-computer": {
    prompt: "Make 000 and 111 equally likely, with matching phase.",
    hint: "Start with Reset. Add CX from A to B, then change the target to C and add CX from A to C. Measure 100 times.",
    example: presets["Three linked"],
    measure: (v) => {
      const f = ghzChance(evolve(v));
      return {
        won: f > 1 - 1e-10,
        reading: fmt(100 * f, 1) + "% match with the three-qubit GHZ state",
      };
    },
  },
  "error-correction": {
    prompt: "Repair one injected flip, then see why two can fool the checks.",
    hint: "If both checks disagree, the shared middle wire is the single-error suspect.",
    example: [2, 2, 10],
    measure: ([mask, fix]) => ({
      won: !!mask && mask === correction[fix],
      reading: !mask
        ? "Inject one error first."
        : mask === correction[fix]
          ? "The encoded state is restored."
          : "Compare the two checks before choosing your repair.",
    }),
  },
  teleportation: {
    prompt:
      "Choose the correction that works for every input with this message.",
    hint: "The first bit calls for Z when it is 1. The second calls for X when it is 1.",
    example: [65, 35, 1, 1],
    measure: (v) => ({
      won: v[2] === v[3],
      reading:
        v[2] === v[3]
          ? "Works for any input."
          : transfer(v).fidelity > 1 - 1e-9
            ? "This input matches by chance. Try another tilt."
            : "Try a different correction.",
    }),
  },
  grover: {
    prompt: "Stop at the first peak in the chance of success.",
    hint: "Follow the first rise. Stop just before the next round takes you downhill.",
    example: [4, 3],
    measure: ([b, k]) => ({
      won: k === bestRound(2 ** b),
      reading:
        fmt(100 * groverChance(2 ** b, k), 1) +
        "% success · " +
        (k === bestRound(2 ** b)
          ? "First peak."
          : k < bestRound(2 ** b)
            ? "Try another round."
            : "You passed the first peak."),
    }),
  },

  "double-slit": goal(
    "Wash out the stripes while both slits stay open.",
    "Make the two path markers easier to tell apart. Try the left end of path similarity.",
    [2000, 0, 100, 550],
    ([, v]) => v,
    near(0),
    "% stripe visibility in the model",
    0,
  ),
  lens: goal(
    "Turn the arcs into a perfectly centred Einstein ring.",
    "Bring the source directly behind the lens. Use the small step buttons to centre it.",
    [0, 0.12],
    ([x]) => Math.abs(x),
    near(0),
    " from centre",
    2,
  ),
  bell: goal(
    "Push the Bell score above 2.8.",
    "Sweep slowly around the middle of the angle range.",
    [22.5],
    ([x]) => {
      const [a, b, c, d] = bell(x);
      return Math.abs(a + b + c - d);
    },
    (v) => v > 2.8,
    " points",
    3,
  ),
  clocks: goal(
    "Age about five years during ten Earth years. Get within a tenth of a year.",
    "Speed up if too much ship time passes. Try between 85% and 90%.",
    [86.6],
    ([v]) => 10 * Math.sqrt(1 - (v / 100) ** 2),
    near(5, 0.1),
    " years aboard",
    2,
  ),
  "gravity-clock": goal(
    "Make a distant hour last 30 minutes nearby, within one minute.",
    "Move closer to slow the hovering clock.",
    [1.33],
    ([r]) => 60 * Math.sqrt(1 - 1 / r),
    near(30, 1),
    " minutes nearby",
    2,
  ),
  polarizers: goal(
    "Get at least 12% of the light through crossed filters.",
    "Insert the middle filter and rotate it halfway between the others.",
    [1, 45],
    ([on, a]) => 100 * light(a, on),
    (v) => v >= 12,
    "% transmitted",
    2,
  ),
  circle: goal(
    "Fit waves with a length between 3 and 3.2 units.",
    "Try twice as many waves as the radius in units.",
    [2, 4],
    ([r, n]) => (2 * Math.PI * r) / n,
    near(3.1, 0.1),
    " units per wave",
    2,
  ),
  orbit: goal(
    "Make the orbit circular. Aim for zero eccentricity.",
    "Find the speed that exactly matches circular speed.",
    [1],
    ([v]) => orbit(v).e,
    near(0),
    " eccentricity",
    3,
  ),
  chaos: goal(
    "Keep two different starts within 0.1 for all 48 steps.",
    "Leave a small gap and lower the rule multiplier until the lines stay together.",
    [-6, 2.8],
    ([e, r]) => {
      if (!e) return null;
      let a = 0.2,
        b = a + 10 ** e;
      for (let i = 1; i <= 48; i++) {
        a = r * a * (1 - a);
        b = r * b * (1 - b);
        if (Math.abs(a - b) > 0.1) return i - 1;
      }
      return 48;
    },
    near(48),
    " steps together",
    0,
  ),
  warming: goal(
    "Get 1°C of warming at year 50, within 0.1°C.",
    "Keep the default sensitivity and response time. Try a smaller rise in CO₂.",
    [390, 3, 40],
    ([c, s, t]) => s * Math.log2(c / 280) * (1 - Math.exp(-50 / t)),
    near(1, 0.1),
    " °C at year 50",
    2,
  ),
  charge: goal(
    "Trip the timer after two seconds, within 0.05 seconds.",
    "Increase resistance or capacitance to slow charging.",
    [22, 100],
    ([r, c]) => (Math.log(2.5) * r * c) / 1000,
    near(2, 0.05),
    " seconds",
    3,
  ),
  pi: goal(
    "Get within 0.005 of π. Can you do it twice with different seeds?",
    "Try several seeds with a few thousand dots. More dots can still miss.",
    [4000, 9],
    ([n, seed]) => {
      const rng = random(seed);
      let hits = 0;
      for (let i = 0; i < n; i++)
        hits += (2 * rng() - 1) ** 2 + (2 * rng() - 1) ** 2 <= 1;
      return Math.abs((4 * hits) / n - Math.PI);
    },
    (v) => v <= 0.005,
    " away from π",
    5,
  ),
  test: goal(
    "Make at least half the positive results true positives.",
    "Raise the share with the condition a little at a time.",
    [6],
    ([p]) => (100 * 0.9 * p) / (0.9 * p + 0.05 * (100 - p)),
    (v) => v >= 50,
    "% true among positives",
  ),
  detour: goal(
    "Make the longer route save exactly ten minutes.",
    "Raise the cost of a gold square. There are two on the short path.",
    [10],
    ([m]) => shortest(terrain(m), false).cost - shortest(terrain(m), true).cost,
    near(10),
    " minutes saved",
    0,
  ),
  transit: goal(
    "Block 350 to 410 parts per million, close to the MOST example.",
    "Centre the planet and try a radius near 2% of the star. Use the small step buttons for precision.",
    [1.95, 0, 0],
    ([r, b, x]) => 1e6 * depth(r / 100, Math.hypot(b, x)),
    near(380, 30),
    " parts per million blocked here",
    0,
  ),
  "string-duality": goal(
    "Balance momentum and winding with both contributions above zero.",
    "Set both numbers to one and change the radius until the bars match.",
    [1, 1, 1],
    ([r, n, w]) => {
      let [a, b] = circleTerms(r, n, w);
      return a && b ? (100 * Math.min(a, b)) / Math.max(a, b) : 0;
    },
    near(100),
    "% balance",
    2,
  ),
  absorption: goal(
    "Let one eighth of the beam through, within half a percentage point.",
    "If each layer halves the light, how many layers do you need?",
    [300, 50],
    ([d, t]) => 100 * transmission(d, t),
    near(12.5, 0.5),
    "% transmitted",
    2,
  ),
  hawking: {
    prompt: "Match the microwave sky to within 10%.",
    hint: "Try the Moon’s mass. If the dot is below the line, make the hole a little lighter.",
    example: [-7.65],
    measure([m]) {
      const ratio = hawkingK(m) / backgroundK,
        won = Math.abs(ratio - 1) <= 0.1;
      return {
        won,
        reading: won
          ? "Within 10% of 2.725 K"
          : ratio < 1
            ? "Too cold · try a smaller mass"
            : "Too warm · try a larger mass",
      };
    },
  },
  neutrinos: goal(
    "Get at least 95 of every 100 detections in the other flavour.",
    "Keep the mixing angle near 45°. Move the detector to a gold peak.",
    [500, 1, 45],
    (v) => 100 * changed(...v),
    (n) => n >= 95,
    "% in the other flavour",
    0,
  ),
};

import { barrier, aberration, inspiral, photons, tally } from "./physics.mjs";
import { dwarf, mismatch } from "./galaxies.mjs";
Object.assign(challenges, {
  tunnelling: {
    prompt:
      "Get 1 to 2 electrons through per 100 on average while the barrier is higher than their energy.",
    hint: "Keep the starting energies and make the barrier slightly wider than a third of a nanometre.",
    example: [0.38, 2, 4],
    measure([w, e, h]) {
      const p = 100 * barrier(e, h, w);
      return {
        won: e < h && p >= 1 && p <= 2,
        reading:
          fmt(p, 3) +
          " per 100 · " +
          (e < h ? "below the top" : "at or above the top"),
      };
    },
  },
  starflight: {
    prompt:
      "Move a star that starts directly beside you to within 10° of straight ahead.",
    hint: "Keep the starting angle at 90°. Try the last few steps of the speed slider.",
    example: [99, 90],
    measure([v, a]) {
      const angle = (aberration((a * Math.PI) / 180, v / 100) * 180) / Math.PI;
      return {
        won: a === 90 && angle <= 10,
        reading: "From " + a + "° to " + fmt(angle, 2) + "°",
      };
    },
  },
  chirp: goal(
    "Make the clip last at least three seconds.",
    "Try reducing both masses.",
    [5, 5, 60],
    ([a, b]) => inspiral(a, b).seconds,
    (n) => n >= 3,
    " seconds",
    3,
  ),
  "galaxy-rotation": {
    prompt: "Match DDO 154 with a typical speed difference under 2 km/s.",
    hint: "Select DDO154. Try a halo speed near 48 km/s and a core radius just over 2 kpc. The score uses all its dots.",
    example: [dwarf, 48, 2.4, 1, 100],
    measure(v) {
      const err = mismatch(...v);
      return {
        won: v[0] === dwarf && err !== null && err < 2,
        reading:
          (v[0] === dwarf ? "" : "Return to DDO154 for this challenge. ") +
          (err === null
            ? "Some radii have no circular solution."
            : fmt(err, 2) + " km/s root mean square difference"),
      };
    },
  },
  bb84: {
    prompt:
      "Find a batch where Eve reads every photon but all the retained bits still agree.",
    hint: "Turn Eve on and try a few batch numbers. A short sample can miss her by chance.",
    example: [1, 1, 1],
    measure([on, , deal]) {
      const { kept, errors } = tally(photons(deal, on));
      return {
        won: !!on && kept > 0 && errors === 0,
        reading:
          (on ? "Eve on" : "Eve off") +
          " · " +
          errors +
          " disagreements in " +
          kept +
          " kept bits",
      };
    },
  },
});
