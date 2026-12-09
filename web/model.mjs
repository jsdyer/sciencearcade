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
const link = (u, t) => '<a href="' + u + '">' + t + "</a>",
  cc = (s, t) => link("https://coolcode.ca/" + s + "/", t);
const kind = {
  "Tested result": "tested",
  "Illustrative model": "model",
  "Hypothetical physics": "idea",
  "Theoretical prediction": "idea",
  "Open question": "idea",
  Mathematics: "",
  Algorithm: "",
};
const badge = (k) => '<span class="badge ' + kind[k] + '">' + k + "</span>";
function plot(xmax, ymax, unit, yn = 1) {
  let s = txt(53, 21, unit, muted, 16);
  for (let j = 0; j <= 4; j++) {
    let y = 214 - j * 43;
    s +=
      line(55, y, 494, y) +
      txt(46, y + 5, fmt((ymax * j) / 4, yn), muted, 15, "end");
  }
  for (let j = 0; j <= 4; j++)
    s += txt(
      55 + j * 109.75,
      239,
      fmt((xmax * j) / 4, Number.isInteger(xmax / 4) ? 0 : 1),
      muted,
      15,
      "middle",
    );
  return s;
}
const original = [
  {
    slug: "clocks",
    short: "Two clocks",
    field: "Physics",
    kind: "Tested result",
    title: "Can ten years pass on Earth while you age five?",
    hook: "Set a spacecraft’s cruising speed. Compare two clocks over the same ten years in Earth’s reference frame.",
    tags: "Einstein relativity gravity light time dilation twin",
    controls: [
      [
        "Speed as a share of light speed",
        0,
        99.9,
        0.1,
        80,
        (v) => fmt(v, 1) + "%",
      ],
    ],
    preset: ["Try 99%", 99],
    question:
      "Imagine 99% of light speed. How much time passes on board during ten Earth years?",
    answers: ["About 1.4 years", "About 4 years", "About 9 years"],
    correct: 0,
    answer:
      "At 99% of light speed, the moving clock accumulates about 1.41 years. Try 86.6% to get very close to five. Everyone on board experiences their own clock ticking normally.",
    notes:
      "<p><strong>Tested physics.</strong> For uniform motion, elapsed time aboard is T × √(1 − β²), where T is the Earth-frame interval and β is speed divided by light speed. This compares the same two events on the ship’s path using Earth-frame coordinates. Imagine a network of synchronised Earth-frame clocks. Signal travel time, gravity and any return journey are left out.</p><p>" +
      link(
        "https://www.einstein-online.info/en/spotlight/light-clocks-time-dilation/",
        "Einstein Online · light clocks",
      ) +
      " · Next, explore a different reason clocks disagree in " +
      cc("clockchanges", "Clock Changes") +
      ".</p>",
    draw([v]) {
      let t = 10 * Math.sqrt(1 - (v / 100) ** 2),
        s = "";
      for (const [x, n, c, label] of [
        [133, 10, sun, "Earth frame"],
        [387, t, mint, "Spacecraft"],
      ]) {
        s +=
          txt(x, 27, label, c, 18, "middle") +
          '<circle cx="' +
          x +
          '" cy="128" r="76" fill="none" stroke="' +
          grid +
          '" stroke-width="10"/><circle cx="' +
          x +
          '" cy="128" r="76" fill="none" stroke="' +
          c +
          '" stroke-width="10" pathLength="100" stroke-dasharray="' +
          10 * n +
          ' 100" transform="rotate(-90 ' +
          x +
          ' 128)"/>';
        for (let j = 0; j < 10; j++) {
          let a = (j * pi) / 5;
          s += line(
            x + 58 * Math.sin(a),
            128 - 58 * Math.cos(a),
            x + 66 * Math.sin(a),
            128 - 66 * Math.cos(a),
            muted,
            2,
          );
        }
        s +=
          txt(x, 132, fmt(n, 2), ink, 30, "middle") +
          txt(x, 154, "years", muted, 16, "middle");
      }
      return [
        s +
          txt(
            260,
            246,
            "One full ring represents ten years",
            muted,
            17,
            "middle",
          ),
        "<b>" + fmt(10 - t, 2) + " fewer years</b> pass aboard the ship.",
        "Both rings measure elapsed time. The ship coasts at constant speed.",
      ];
    },
  },
  {
    slug: "lens",
    drag: {
      control: 0,
      left: 67,
      right: 191,
      region: [0, 260],
      snap: 0.05,
      prompt: "Drag across the left circle to line up the light.",
    },
    short: "Bend light",
    field: "Physics",
    kind: "Illustrative model",
    title: "Can gravity turn a distant light into a ring?",
    hook: "Move a small, round source behind a compact mass. Compare where the source would appear without bending against the image predicted by gravity.",
    tags: "Einstein ring general relativity lensing galaxies gravity black holes astronomy light",
    controls: [
      ["Horizontal offset", -1, 1, 0.01, 0.35, (v) => fmt(v, 2)],
      ["Source radius", 0.04, 0.22, 0.01, 0.12, (v) => fmt(v, 2)],
    ],
    preset: ["Line them up", 0, 0.12],
    question:
      "With perfect alignment, what shape does this symmetric lens produce?",
    answers: ["A ring", "A straight line", "A single dot"],
    correct: 0,
    answer:
      "A ring. Every direction around this ideal lens is equivalent. Try moving just a little off centre and watch the bright arcs separate.",
    notes:
      "<p><strong>Observed effect.</strong> Gravity bends light and astronomers have imaged Einstein rings. These drawings use a deliberately simple foreground point mass and a circular background source with a bright centre. The gold dot marks the lens position. Its size is symbolic. Both panels use the same angular scale.</p><p><strong>How the image is drawn.</strong> Measure angles in units of the Einstein radius, the ring radius for a perfectly aligned point source. At each image direction and positive radius r, light maps back to a signed source displacement r − 1/r along that direction. Colour the image wherever this lands inside the source. Each coloured contour follows the same mapping. Light from one source can arrive from multiple directions. There is no extra emitter.</p><p>The sketch ignores the atmosphere, the telescope, light from the foreground mass, occultation and the complex mass distribution of real galaxies. The colours are illustrative. Compare with " +
      link(
        "https://science.nasa.gov/missions/hubble/nasa-hubble-finds-double-einstein-ring/",
        "a Hubble observation involving multiple galaxies",
      ) +
      " and see " +
      link(
        "https://www.resceu.s.u-tokyo.ac.jp/workshops/resceu24s/docs/Intro_lensing2_AnupreetaMore_Kanazawa2024.pdf",
        "a lecture on gravitational lensing (PDF)",
      ) +
      ".</p>",
    draw([b, a]) {
      const X = 391,
        Y = 134,
        S = 62,
        R = (u) => (u + Math.sqrt(u * u + 4)) / 2,
        colors = [
          "#184574",
          "#206da2",
          "#3daed2",
          "#75ebe6",
          "#c3f8f3",
          "#ffffff",
        ];
      let s =
        txt(129, 23, "Without bending", muted, 18, "middle") +
        txt(X, 23, "Through the lens", muted, 18, "middle") +
        line(260, 10, 260, 249);
      for (let x of [129, X]) {
        s +=
          '<circle cx="' +
          x +
          '" cy="' +
          Y +
          '" r="' +
          S +
          '" fill="none" stroke="' +
          grid +
          '" stroke-width="1.5" stroke-dasharray="4 6"/>';
        s += line(x - 6, Y, x + 6, Y, muted) + line(x, Y - 6, x, Y + 6, muted);
      }
      for (let k = 0; k < colors.length; k++) {
        let radius = a * (1 - k * 0.15),
          poly = [],
          inner = [],
          outer = [],
          limit = Math.abs(b) > radius ? Math.asin(radius / Math.abs(b)) : pi,
          centre = b < 0 ? pi : 0;
        s += dot(129 + b * S, Y, radius * S, colors[k]);
        for (let base of limit === pi ? [0] : [centre, centre + pi]) {
          inner = [];
          outer = [];
          for (let j = 0; j <= 360; j++) {
            let t = base - limit + (2 * limit * j) / 360,
              c = Math.cos(t),
              h = Math.sin(t),
              d = Math.sqrt(Math.max(0, radius ** 2 - (b * h) ** 2));
            for (let [arr, u] of [
              [inner, b * c - d],
              [outer, b * c + d],
            ]) {
              let r = S * R(u);
              arr.push((X + r * c).toFixed(2) + "," + (Y + r * h).toFixed(2));
            }
          }
          poly.push(
            '<polygon fill="' +
              colors[k] +
              '" points="' +
              outer.concat(inner.reverse()).join(" ") +
              '"/>',
          );
        }
        s += poly.join("");
      }
      s +=
        dot(X, Y, 4.5, sun) +
        txt(129, 254, "One distant source", ink, 17, "middle") +
        txt(X, 254, "Gold dot = lens position", sun, 16, "middle");
      return [
        s,
        b === 0
          ? "<b>Perfect alignment.</b> The source appears as a complete, symmetric ring."
          : Math.abs(b) < a
            ? "<b>A ring with uneven brightness.</b> The source still covers the centre line."
            : Math.abs(Math.abs(b) - a) < 1e-9
              ? "<b>Right at the boundary.</b> The two arcs meet at their tips."
              : "<b>Two images of one source.</b> Move the offset toward zero to stretch the arcs.",
        "The dashed guide has a radius of one Einstein radius. Both controls use that same angular unit.",
      ];
    },
  },
  {
    slug: "circle",
    short: "Hidden dimensions",
    field: "Frontier physics",
    kind: "Hypothetical physics",
    title: "Could a direction be too small to notice?",
    hook: "Imagine one extra direction that loops back on itself. Shrink the loop and see which waves still fit around it.",
    tags: "string theory quantum gravity compactification extra dimensions Kaluza Klein waves",
    controls: [
      ["Loop radius", 1, 5, 0.25, 3, (v) => fmt(v, 2) + " units"],
      ["Waves around the loop", 1, 5, 1, 2, String],
    ],
    preset: ["Halve default radius", 1.5, 2],
    question:
      "Keep the same number of waves. What happens to their wavelength if the radius halves?",
    answers: ["It halves", "It doubles", "It stays fixed"],
    correct: 0,
    answer:
      "The circumference halves, so each wave gets half the space. In a simple wave model the allowed wave numbers spread farther apart.",
    notes:
      "<p><strong>Geometry we can calculate.</strong> A periodic wave must meet itself after one circuit. For n whole cycles around radius R, wavelength is 2πR/n and wave number is n/R. The wavy outline draws amplitude outward for visibility. The dashed circle is the underlying loop. Only positive modes are shown. The constant mode has zero wave number.</p><p><strong>The speculative step.</strong> Some theories, including versions of string theory, use compact extra dimensions. This picture assumes one exists. Ordinary circular waves obey the same rule. It supplies no detection of an extra dimension and omits string winding, particles and interactions. A physical proposal would need specific observable predictions and tests against alternatives.</p><p>" +
      link(
        "https://home.cern/science/physics/extra-dimensions-gravitons-and-tiny-black-holes",
        "CERN · searches for extra dimensions",
      ) +
      " · " +
      link(
        "https://www.cambridge.org/core/books/supersymmetry-and-string-theory/compactification-of-string-theory-i-tori-and-orbifolds/53A3E770973ACA48F130215576C845E2",
        "Cambridge · string theory background",
      ) +
      "</p>",
    draw([r, n]) {
      let R = 18 * r,
        s =
          txt(127, 23, "Loop seen end-on", muted, 17, "middle") +
          '<circle cx="127" cy="137" r="' +
          R +
          '" fill="none" stroke="' +
          ice +
          '" stroke-dasharray="4 4" stroke-width="2"/>';
      s +=
        path(
          series(400, (i) => {
            let a = (i * pi) / 200,
              b = R + Math.min(13, R * 0.36) * Math.sin(n * a);
            return [127 + b * Math.cos(a), 137 + b * Math.sin(a)];
          }),
          mint,
          3,
        ) +
        line(127, 137, 127 + R, 137, sun, 2) +
        dot(127, 137, 4, sun) +
        txt(127, 259, "Radius " + fmt(r, 2), sun, 16, "middle") +
        txt(280, 23, "Allowed wave numbers", muted, 17);
      for (let j = 1; j <= 5; j++) {
        let y = 54 + (j - 1) * 40,
          c = j === n ? mint : muted;
        s +=
          txt(269, y + 5, "n=" + j, c, 16) +
          rect(311, y - 5, 140, 9, grid) +
          rect(311, y - 5, (28 * j) / r, 9, c) +
          txt(507, y + 5, fmt(j / r, 2), c, 16, "end");
      }
      return [
        s + txt(388, 259, "Inverse length units", muted, 16, "middle"),
        "Each wave spans <b>" + fmt((2 * pi * r) / n, 2) + " length units</b>.",
        "The loop is assumed. The spacing follows mathematically once you make that assumption.",
      ];
    },
  },
  {
    slug: "warming",
    short: "Climate lag",
    field: "Climate",
    kind: "Illustrative model",
    title: "If CO₂ stopped rising, could warming continue?",
    hook: "Start a model planet in balance. Instantly raise its CO₂ from 280 ppm, then hold it there. Watch the temperature approach a new balance.",
    tags: "global warming atmosphere greenhouse feedback carbon climate change ocean lag",
    controls: [
      ["CO₂ held at", 280, 840, 10, 560, (v) => v + " ppm"],
      ["Warming per doubling", 2, 5, 0.1, 3, (v) => fmt(v) + " °C"],
      ["Response time", 10, 100, 5, 40, (v) => v + " years"],
    ],
    preset: ["Slower response", 560, 3, 80],
    question:
      "With the same CO₂ step and warming per doubling, what does a longer response time change?",
    answers: ["Final warming", "How fast it arrives", "Both"],
    correct: 1,
    answer:
      "The curves approach the same temperature. A slower response leaves more of the warming still to come at year 50.",
    notes:
      "<p><strong>Established finding.</strong> Human greenhouse gas emissions have warmed Earth. This sketch asks how a system with thermal inertia responds. It holds concentration fixed after an artificial jump. Stopping emissions would be a different experiment.</p><p><strong>Teaching approximation.</strong> The equilibrium change is S × log₂(C/280). At year t the change is that value × (1 − exp(−t/τ)). S is assumed warming per doubling and τ is one adjustable time constant. At τ the response is about 63% complete. The slider ranges illustrate sensitivity and carry no probabilities. Real oceans respond on several timescales. Other forcings, regional variation, carbon uptake and natural variability are omitted. This is an idealised step response with no calendar forecast.</p><p>" +
      link(
        "https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_Chapter07.pdf",
        "IPCC AR6 · energy balance and sensitivity (PDF)",
      ) +
      " · " +
      link(
        "https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_SPM.pdf",
        "Evidence for human influence (PDF)",
      ) +
      " · Explore local observations in " +
      cc("weatherarchive", "Weather Archive") +
      ".</p>",
    draw([c, S, tau]) {
      let eq = S * Math.log2(c / 280),
        f = (t) => eq * (1 - Math.exp(-t / tau)),
        Y = (v) => 214 - (172 * v) / 8;
      return [
        plot(200, 8, "Warming above the starting temperature (°C)", 0) +
          line(55, Y(eq), 494, Y(eq), sun, 2, "7 5") +
          path(
            series(200, (i) => [55 + (439 * i) / 200, Y(f(i))]),
            mint,
          ) +
          dot(164.75, Y(f(50)), 6, ink) +
          txt(274, 262, "Years since the jump", muted, 16, "middle"),
        "At year 50 the model has warmed <b>" +
          fmt(f(50), 2) +
          " °C</b>. Its eventual change is <b>" +
          fmt(eq, 2) +
          " °C</b>.",
        "Solid curve = model response. Dashed line = eventual warming. White dot = year 50.",
      ];
    },
  },
  {
    slug: "charge",
    short: "Charge a circuit",
    field: "Engineering",
    kind: "Tested result",
    title: "Can a resistor slow a clock?",
    hook: "An ideal 5 V supply starts charging an empty capacitor. Imagine a timer that triggers when the capacitor reaches 3 V. How long will it wait?",
    tags: "electrical electronics circuits engineering RC resistance capacitor timing voltage",
    controls: [
      ["Resistance", 1, 50, 1, 10, (v) => v + " kΩ"],
      ["Capacitance", 10, 200, 10, 100, (v) => v + " μF"],
    ],
    preset: ["Double the default R", 20, 100],
    question:
      "If you double only the resistance, how long does the same 3 V trigger take?",
    answers: ["Half as long", "Twice as long", "Same time"],
    correct: 1,
    answer:
      "Twice as long. The product of resistance and capacitance sets the time scale. The final voltage stays at 5 V.",
    notes:
      "<p><strong>Ideal circuit.</strong> With constant supply V and zero starting charge, the capacitor voltage is V × (1 − exp(−t/RC)). The time to 3 V here is −RC × ln(1 − 3/5). Multiply kΩ by μF and divide by 1,000 for seconds. This ignores leakage, tolerances and loading by the timer. The dotted reference always uses 10 kΩ and 100 μF. The time axis adjusts to keep the trigger visible.</p><p>" +
      link(
        "https://openstax.org/books/university-physics-volume-2/pages/10-5-rc-circuits",
        "OpenStax · RC circuits",
      ) +
      " · Try Climate lag next and look for the same curve at a very different scale.</p>",
    draw([r, c]) {
      let tau = (r * c) / 1000,
        t = -tau * Math.log(0.4),
        end = Math.max(4, Math.ceil(tau)),
        X = (x) => 55 + (439 * x) / end,
        Y = (y) => 214 - (172 * y) / 5;
      let curve = (a) =>
        series(360, (i) => [
          X((end * i) / 360),
          Y(5 * (1 - Math.exp((-end * i) / (360 * a)))),
        ]);
      return [
        plot(end, 5, "Voltage across the capacitor (V)", 2) +
          line(55, Y(3), 494, Y(3), sun, 2, "6 4") +
          path(curve(tau), mint, 4) +
          path(curve(1), ice, 2, "2 6") +
          dot(X(t), Y(3), 6, sun) +
          txt(274, 262, "Seconds after connection", muted, 16, "middle"),
        "The timer trips at <b>" +
          fmt(t, 3) +
          " seconds</b>. One time constant is " +
          fmt(tau, 3) +
          " seconds.",
        "Solid = your circuit. Dotted = default circuit. Gold = 3 V trigger. Matching curves overlap.",
      ];
    },
  },
  {
    slug: "test",
    short: "A positive test",
    field: "Medicine",
    kind: "Illustrative model",
    title: "How can a good test produce mostly false alarms?",
    hook: "Try the same fictional test in different groups of 10,000 people. It detects 90% of people with a condition and flags 5% of those without it.",
    tags: "medicine health screening false positives probability statistics base rate Bayes",
    controls: [["Share with the condition", 1, 50, 1, 1, (v) => v + "%"]],
    preset: ["Try 20%", 20],
    question:
      "If the share with the condition rises to 20%, roughly what fraction of positive results will be true positives?",
    answers: ["About 20%", "About 50%", "About 82%"],
    correct: 2,
    answer:
      "About 82%. Of 2,000 people with the condition, 1,800 test positive. Among 8,000 others, 400 also test positive. That makes 1,800 out of 2,200.",
    notes:
      "<p><strong>Probability exercise.</strong> These are expected counts in an invented population. Sensitivity is 90% and specificity is 95%. The fraction of positives that are true is true positives divided by all positives. The bars partition each labelled group. The bottom bar zooms in on just the positives. The example has no diagnostic use.</p><p>" +
      link(
        "https://www.ncbi.nlm.nih.gov/books/NBK550207/",
        "NCBI Bookshelf · test performance measures",
      ) +
      "</p>",
    draw([p]) {
      let n = 100 * p,
        a = 0.9 * n,
        b = 0.05 * (10000 - n),
        q = a / (a + b),
        s = txt(16, 23, "Start with 10,000 people", ink, 19);
      s +=
        txt(16, 57, fmt(n, 0) + " with the condition", muted, 17) +
        rect(16, 68, 488, 17, grid) +
        rect(16, 68, 488 * 0.9, 17, mint) +
        txt(16, 108, fmt(a, 0) + " test positive", mint, 17);
      s +=
        txt(16, 143, fmt(10000 - n, 0) + " without the condition", muted, 17) +
        rect(16, 154, 488, 17, grid) +
        rect(16, 154, 488 * 0.05, 17, sun) +
        txt(16, 194, fmt(b, 0) + " test positive", sun, 17);
      s +=
        txt(
          16,
          226,
          "Now look only at the " + fmt(a + b, 0) + " positive results",
          ink,
          17,
        ) +
        rect(16, 236, 488, 21, sun) +
        rect(16, 236, 488 * q, 21, mint);
      return [
        s,
        "Of all positives, <b>" +
          fmt(100 * q) +
          "% are true positives</b>. " +
          fmt(n - a, 0) +
          " people with the condition test negative.",
        "Each bar represents its own group. Green = true positive. Gold = false positive. Grey = negative. Fictional example.",
      ];
    },
  },
  {
    slug: "chaos",
    short: "A tiny difference",
    field: "Maths",
    kind: "Mathematics",
    title: "How long can two nearly identical worlds agree?",
    hook: "Start two numbers near 0.2. Apply the same rule to both again and again. Find the first step where their gap exceeds 0.1.",
    tags: "chaos butterfly effect logistic map math nonlinear prediction iteration",
    controls: [
      [
        "Starting gap",
        -9,
        0,
        1,
        -6,
        (v) => (v === 0 ? "Identical" : (10 ** v).toFixed(-v)),
      ],
      ["Rule multiplier", 2.5, 4, 0.01, 4, (v) => fmt(v, 2)],
    ],
    preset: ["Try a calmer rule", -6, 2.8],
    question:
      "Does a tiny difference grow dramatically for every setting of the multiplier?",
    answers: ["Yes", "No"],
    correct: 1,
    answer:
      "At 2.8 these starts approach the same fixed point. At 4 a tiny initial gap can grow large. The rule is deterministic in both cases.",
    notes:
      "<p><strong>Exact rule, numerical illustration.</strong> Each step computes x → r × x × (1 − x). The starts are 0.2 and 0.2 plus the chosen gap. “Identical” sets the gap to zero. The 0.1 threshold is our visual yardstick. Floating-point rounding matters after many iterations. A finite plot alone cannot establish chaos. This is a mathematical example, with no measured weather or population data.</p><p>" +
      link(
        "https://mathworld.wolfram.com/LogisticMapR%3D4.html",
        "Wolfram MathWorld · logistic map at r = 4",
      ) +
      "</p>",
    draw([e, r]) {
      let a = 0.2,
        b = a + (e === 0 ? 0 : 10 ** e),
        A = [],
        B = [],
        first = -1;
      for (let i = 0; i <= 48; i++) {
        if (first < 0 && Math.abs(a - b) > 0.1) first = i;
        A.push([55 + (439 * i) / 48, 214 - 172 * a]);
        B.push([55 + (439 * i) / 48, 214 - 172 * b]);
        a = r * a * (1 - a);
        b = r * b * (1 - b);
      }
      return [
        plot(48, 1, "Value after each step", 2) +
          (first < 0
            ? ""
            : line(A[first][0], 42, A[first][0], 214, ice, 2, "3 5")) +
          path(A, mint, 3) +
          path(B, sun, 2.5, "5 4") +
          txt(274, 262, "Step", muted, 16, "middle"),
        first < 0
          ? "The gap stays at or below 0.1 for <b>all 48 steps</b>."
          : "The gap first exceeds 0.1 at <b>step " + first + "</b>.",
        "Solid = first start. Dashed = second start. A vertical marker shows the first crossing, if any.",
      ];
    },
  },
];
// Pure numerical models and original SVG drawings. All strings in diagrams come
// from this catalogue or bounded numbers. URL parameters are validated in state().
export function random(seed = 1729) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
export function intensity(x, w, d, v) {
  // Fraunhofer approximation. x is mm, w nm, d micrometres, L = 1 m, width = 20 µm.
  const phase = (pi * x) / w,
    a = 20 * phase;
  return (a ? Math.sin(a) / a : 1) ** 2 * (1 + v * Math.cos(2 * d * phase));
}
export function hits(w, d, v, n) {
  const weights = series(449, (i) => intensity((i - 224.5) / 7.5, w, d, v)),
    cdf = [];
  let sum = 0;
  for (const y of weights) cdf.push((sum += y));
  const rand = random(),
    points = [];
  for (let j = 0; j < n; j++) {
    const u = rand() * sum;
    let lo = 0,
      hi = cdf.length - 1;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (cdf[m] < u) lo = m + 1;
      else hi = m;
    }
    points.push([35 + lo + rand(), 35 + rand() * 107]);
  }
  return points;
}
export function bell(a) {
  const r = (a * pi) / 180;
  return [Math.cos(2 * r), Math.cos(2 * r), Math.cos(2 * r), Math.cos(6 * r)];
}
export function light(a, insert) {
  return insert ? Math.sin((2 * a * pi) / 180) ** 2 / 8 : 0;
}
export function orbit(u) {
  return {
    e: Math.abs(u * u - 1),
    bound: u < Math.SQRT2,
    nearest: u >= 1 ? 1 : (u * u) / (2 - u * u),
  };
}
const quantum = [
  {
    slug: "double-slit",
    short: "Double slit",
    field: "Quantum physics",
    kind: "Tested result",
    title: "How do single dots turn into stripes?",
    hook: "Send light through two narrow slits. Each dot marks one simulated arrival. Let them build up, then make the two paths distinguishable.",
    tags: "quantum wave particle interference photon probability which way diffraction",
    controls: [
      ["Arrivals", 10, 3000, 10, 800, (v) => fmt(v, 0)],
      [
        "Path similarity",
        0,
        100,
        1,
        100,
        (v) =>
          v +
          "%" +
          (v === 0 ? " · distinct" : v === 100 ? " · identical markers" : ""),
      ],
      ["Slit spacing", 50, 180, 5, 100, (v) => v + " µm"],
      ["Wavelength", 400, 700, 10, 550, (v) => v + " nm"],
    ],
    preset: ["Mark the paths", 2000, 0, 100, 550],
    sweep: [0, 10, 3000, 90, "Send photons"],
    question:
      "If a physical marker perfectly distinguishes the paths, what happens to the narrow stripes?",
    answers: ["They vanish", "They get sharper", "Nothing changes"],
    correct: 0,
    answer:
      "The stripes wash out. The broad diffraction envelope remains. Nobody has to read the marker. Move path similarity back to 100% to recover interference.",
    notes:
      "<p><strong>Observed effect, simulated dots.</strong> Each arrival samples a far-field distribution for equally illuminated slits 20 µm wide, one metre from a screen. In the small-angle approximation the weight is sinc²(πax/λL) × [1 + V cos(2πdx/λL)], with sinc(z) = sin(z)/z. The width is a, spacing d, wavelength λ, screen distance L and horizontal position x. V is the overlap magnitude of two ideal marker states with zero relative phase. Orthogonal markers give V = 0. This is a conditional distribution over the displayed window. The vertical spread and colours aid visibility.</p><p>The same seeded random stream lets you replay the buildup. The experiment tests interference. Several interpretations of quantum mechanics agree on this pattern.</p><p>" +
      link(
        "https://openstax.org/books/university-physics-volume-3/pages/4-3-double-slit-diffraction",
        "OpenStax · two-slit diffraction",
      ) +
      " · " +
      link(
        "https://plato.stanford.edu/entries/qm-decoherence/",
        "Stanford Encyclopedia · decoherence",
      ) +
      "</p>",
    draw([n, v, d, w]) {
      let pts = hits(w, d, v / 100, n),
        s =
          txt(35, 20, "Simulated screen", muted, 16) +
          txt(485, 20, fmt(n, 0) + " arrivals", mint, 16, "end") +
          rect(30, 28, 460, 122, "#060e23", 7);
      s +=
        '<path stroke="' +
        mint +
        '" stroke-width="2.2" stroke-linecap="round" opacity=".86" d="' +
        pts
          .map(([x, y]) => "M" + x.toFixed(1) + " " + y.toFixed(1) + "h.01")
          .join("") +
        '"/>';
      s +=
        txt(35, 172, "Expected pattern", sun, 15) +
        path(
          series(900, (i) => [
            35 + i / 2,
            222 - (46 * intensity(i / 15 - 30, w, d, v / 100)) / (1 + v / 100),
          ]),
          sun,
          2,
        ) +
        line(35, 223, 485, 223);
      for (let i = -30; i <= 30; i += 10)
        s += txt(260 + 7.5 * i, 242, i, muted, 14, "middle");
      return [
        s + txt(260, 262, "Position on screen (mm)", muted, 14, "middle"),
        v
          ? "Stripe spacing near the centre is <b>" + fmt(w / d, 2) + " mm</b>."
          : "<b>The interference stripes are gone.</b> The broad envelope remains.",
        "Dots are sampled individually. The gold curve shows relative probability, scaled to its own peak.",
      ];
    },
  },
  {
    slug: "bell",
    short: "Bell’s limit",
    field: "Quantum physics",
    kind: "Tested result",
    title: "Can two distant measurements beat a classical limit?",
    hook: "Turn the analysers for an ideal entangled photon pair. Four correlations combine into one score. See whether it crosses the local bound of 2.",
    tags: "CHSH Bell inequality entanglement quantum nonlocal hidden variables photon correlations",
    controls: [["Angle step", 0, 45, 0.5, 10, (v) => fmt(v) + "°"]],
    preset: ["Try 22.5°", 22.5],
    sweep: [0, 0, 45, 90, "Sweep angles"],
    question: "How high can this ideal quantum score go?",
    answers: ["2", "About 2.83", "4"],
    correct: 1,
    answer:
      "At 22.5° the score reaches 2√2. Experiments can violate the local bound. These correlations still cannot carry a controllable message faster than light.",
    notes:
      "<p>For the maximally entangled polarisation state Φ+, ideal linear analysers have E(a,b) = cos[2(a−b)]. Alice chooses 0 or 2θ. Bob chooses θ or −θ. CHSH adds the first three correlations and subtracts the fourth, giving |3 cos(2θ) − cos(6θ)|. The bars show the four signed terms. These are theoretical averages over many pairs.</p><p>Local hidden-variable models with independent setting choices obey |S| ≤ 2. Experiments test this using counts, statistical uncertainty and checks for loopholes. Violations constrain that class of explanations. They leave several quantum interpretations possible.</p><p>" +
      link(
        "https://www.nobelprize.org/uploads/2023/10/advanced-physicsprize2022-4.pdf",
        "Nobel Prize · experiments with entangled photons",
      ) +
      " · " +
      link(
        "https://quantum.cloud.ibm.com/docs/en/tutorials/chsh-inequality",
        "IBM · CHSH inequality",
      ) +
      "</p>",
    draw([a]) {
      let terms = bell(a).map((v, i) => (i === 3 ? -v : v)),
        S = Math.abs(terms.reduce((x, y) => x + y)),
        s = txt(24, 20, "Four signed terms", muted);
      terms.forEach((v, i) => {
        let y = 46 + 31 * i;
        s +=
          txt(23, y + 6, ["A B", "A B′", "A′ B", "− A′ B′"][i], ink, 16) +
          line(110, y, 420, y) +
          rect(
            Math.min(265, 265 + v * 154),
            y - 7,
            154 * Math.abs(v),
            14,
            v < 0 ? sun : ice,
          ) +
          txt(492, y + 6, fmt(v, 3), ink, 16, "end");
      });
      s +=
        line(265, 31, 265, 157, muted) +
        txt(24, 185, "Combined score", ink) +
        rect(24, 199, 468, 17, grid) +
        rect(24, 199, 117 * S, 17, mint) +
        line(258, 190, 258, 228, sun, 3) +
        txt(258, 249, "Local bound = 2", sun, 16, "middle") +
        txt(24, 249, 0) +
        txt(484, 249, 4);
      return [
        s,
        "<b>" +
          fmt(S, 3) +
          "</b> " +
          (S > 2 + 1e-9 ? "exceeds" : "stays within") +
          " the local bound.",
        "Ideal prediction for angle step " +
          a +
          "°. The fourth term already includes the minus sign.",
      ];
    },
  },
  {
    slug: "polarizers",
    short: "Three filters",
    field: "Physics",
    kind: "Tested result",
    title: "Can adding a filter let more light through?",
    hook: "Two crossed polarizers block the beam. Insert a third between them and rotate it. Try to get the brightest possible output.",
    tags: "polarization photons quantum Malus optics light filters",
    controls: [
      ["Middle filter", 0, 1, 1, 0, (v) => (v ? "Inserted" : "Removed")],
      ["Middle angle", 0, 90, 1, 45, (v) => v + "°"],
    ],
    preset: ["Insert at 45°", 1, 45],
    question:
      "How much unpolarized light can emerge with the middle filter in place?",
    answers: ["None", "12.5%", "50%"],
    correct: 1,
    answer:
      "The first passes half. At 45°, each remaining filter passes half of what reaches it. That leaves one eighth of the original light.",
    notes:
      "<p>Ideal linear polarizers transmit a fraction cos²(Δθ) of incident linearly polarized intensity. The output polarization follows the new axis. The first filter passes half of unpolarized light on average. A classical wave description and individual photon probabilities predict the same fractions. Real filters absorb light and leak some of the blocked polarization.</p><p>" +
      link(
        "https://openstax.org/books/university-physics-volume-3/pages/1-7-polarization",
        "OpenStax · polarization",
      ) +
      "</p>",
    draw([on, a]) {
      let f = light(a, on),
        s = txt(260, 25, "Fraction of the original beam", muted, 17, "middle"),
        levels = [1, 0.5, on ? 0.5 * Math.cos((a * pi) / 180) ** 2 : 0.5, f];
      levels.forEach((v, i) => {
        s +=
          rect(8 + i * 127, 125 - v * 40, 122, v * 80, sun, 1) +
          txt(68 + i * 127, 222, fmt(v * 100, 1) + "%", ink, 17, "middle");
      });
      [0, a, 90].forEach((v, i) => {
        let x = 132 + i * 127;
        if (i === 1 && !on) {
          s += txt(x, 63, "Removed", muted, 16, "middle");
          return;
        }
        s +=
          txt(x, 63, v + "°", mint, 17, "middle") +
          dot(x, 125, 36, "#245575") +
          line(
            x - 29 * Math.sin((v * pi) / 180),
            125 + 29 * Math.cos((v * pi) / 180),
            x + 29 * Math.sin((v * pi) / 180),
            125 - 29 * Math.cos((v * pi) / 180),
            mint,
            5,
          );
      });
      return [
        s,
        "<b>" + fmt(f * 100, 2) + "%</b> of the initial light gets through.",
        "Beam thickness represents intensity. The short lines mark the transmission axes.",
      ];
    },
  },
];
export function shortest(cost, weighted) {
  const n = cost.length,
    dist = Array(n).fill(Infinity),
    prev = Array(n).fill(-1),
    used = new Set();
  dist[0] = 0;
  while (true) {
    let i = -1;
    for (let j = 0; j < n; j++)
      if (!used.has(j) && dist[j] < (i < 0 ? Infinity : dist[i])) i = j;
    if (i < 0 || i === n - 1) break;
    used.add(i);
    for (const j of [
      i - 7,
      i + 7,
      ...(i % 7 ? [i - 1] : []),
      ...(i % 7 < 6 ? [i + 1] : []),
    ]) {
      if (j < 0 || j >= n || !cost[j]) continue;
      let next = dist[i] + (weighted ? cost[j] : 1);
      if (next < dist[j]) {
        dist[j] = next;
        prev[j] = i;
      }
    }
  }
  let route = [];
  if (Number.isFinite(dist[n - 1]))
    for (let i = n - 1; i !== -1; i = prev[i]) route.unshift(i);
  return {
    route,
    cost: route.length
      ? route.slice(1).reduce((s, i) => s + cost[i], 0)
      : Infinity,
  };
}
export function terrain(m) {
  return [
    1,
    1,
    m,
    m,
    1,
    1,
    1,
    1,
    0,
    0,
    0,
    0,
    0,
    1,
    1,
    1,
    1,
    1,
    1,
    0,
    1,
    0,
    0,
    0,
    0,
    1,
    0,
    1,
    1,
    1,
    1,
    1,
    1,
    0,
    1,
    1,
    0,
    0,
    0,
    0,
    0,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
  ];
}
const extra = [
  {
    slug: "orbit",
    short: "Falling sideways",
    field: "Astronomy",
    kind: "Illustrative model",
    title: "How fast do you have to fall sideways to miss a planet?",
    hook: "Launch sideways from twice the planet’s radius. Change the starting speed until the path closes into a circle, hits the planet or escapes.",
    tags: "Newton gravitation orbit escape ellipse space gravity",
    controls: [
      ["Speed / circular speed", 0.1, 1.75, 0.01, 0.9, (v) => fmt(v, 2) + "×"],
    ],
    preset: ["Try escape speed", 1.42],
    sweep: [0, 0.4, 1.6, 120, "Sweep speeds"],
    question: "What multiple of the circular speed is just enough to escape?",
    answers: ["1×", "About 1.414×", "2×"],
    correct: 1,
    answer:
      "The threshold is √2 times the circular speed at the starting radius. At that speed the ideal path is parabolic. The example is just above it.",
    notes:
      "<p>Newtonian two-body motion with a negligible orbiting mass. The starting radius is one distance unit. For speed ratio u the eccentricity is |u²−1| and the radius at angle φ from launch is u² / [1 + (u²−1)cos φ]. The drawing stops at impact or outside the frame. The planet radius is 0.5 units. Air, other bodies and propulsion are omitted. Equal angle steps take unequal times.</p><p>" +
      link(
        "https://openstax.org/books/university-physics-volume-1/pages/13-5-keplers-laws-of-planetary-motion",
        "OpenStax · planetary motion",
      ) +
      " · " +
      cc("planetpapers", "Planet Papers") +
      "</p>",
    draw([u]) {
      let o = orbit(u),
        pts = [];
      for (let j = 0; j <= 720; j++) {
        let a = (j * pi) / 360,
          r = (u * u) / (1 + (u * u - 1) * Math.cos(a));
        if (r <= 0 || r > 8) break;
        pts.push([260 + r * 83 * Math.cos(a), 139 - r * 83 * Math.sin(a)]);
        if (r <= 0.5) break;
      }
      return [
        path(pts, mint) +
          dot(260, 139, 41.5, ice) +
          txt(260, 145, "Planet", "#10263d", 15, "middle") +
          dot(343, 139, 6, sun) +
          line(343, 128, 343, 94, sun, 2) +
          path(
            [
              [337, 101],
              [343, 92],
              [349, 101],
            ],
            sun,
            2,
          ) +
          txt(355, 141, "Start", sun),
        "<b>" +
          (o.nearest <= 0.5
            ? "Impact"
            : !o.bound
              ? "Escape"
              : u === 1
                ? "Circular orbit"
                : "Bound ellipse") +
          "</b> · Eccentricity " +
          fmt(o.e, 3),
        "The path can extend beyond the frame. The arrow shows the initial direction.",
      ];
    },
  },
  {
    slug: "gravity-clock",
    short: "Gravity clocks",
    field: "Physics",
    kind: "Tested result",
    title: "How slowly can a clock tick near a black hole?",
    hook: "Hold a clock still outside an ideal non-spinning black hole. Compare one hour far away with the time on the nearby clock.",
    tags: "Einstein general relativity Schwarzschild time dilation horizon black holes",
    controls: [
      [
        "Distance from centre",
        1.01,
        10,
        0.01,
        2,
        (v) => fmt(v, 2) + " × horizon radius",
      ],
    ],
    preset: ["Hover close", 1.01],
    sweep: [0, 5, 1.01, 120, "Move closer"],
    question:
      "At 1.01 times the horizon radius, how many minutes pass locally per distant hour?",
    answers: ["About 6", "About 30", "Nearly 60"],
    correct: 0,
    answer:
      "About six. Both observers experience their own seconds normally. Remaining stationary so close would require extreme acceleration.",
    notes:
      "<p>In Schwarzschild spacetime, the proper time of a stationary observer relative to a clock at infinity is multiplied by √(1−rₛ/r). The horizon radius rₛ = 2GM/c² sets the length scale. The radius is the Schwarzschild radial coordinate. This excludes rotation, free fall and travel. A stationary observer cannot sit on the horizon. The drawing is a clock comparison, with no claim about the view through a telescope.</p><p>" +
      link(
        "https://www.einstein-online.info/en/explandict/redshift-gravitational/",
        "Einstein Online · gravitational redshift",
      ) +
      " · " +
      cc("chirproom", "Listen to merging black holes in Chirp Room") +
      "</p>",
    draw([r]) {
      let f = Math.sqrt(1 - 1 / r);
      let s =
        dot(122, 132, 76, "#040916") +
        '<circle cx="122" cy="132" r="76" fill="none" stroke="' +
        sun +
        '" stroke-width="2"/>' +
        txt(122, 138, "Horizon", sun, 16, "middle") +
        dot(122 + 76 + 23 * Math.log(r), 132, 6, mint);
      for (const [y, label, n, c] of [
        [50, "Far away", 60, ice],
        [162, "Hovering", 60 * f, mint],
      ])
        s +=
          txt(276, y, label, muted) +
          rect(276, y + 14, 220, 15, grid) +
          rect(276, y + 14, (220 * n) / 60, 15, c) +
          txt(276, y + 57, fmt(n, 2) + " minutes", c, 18);
      return [
        s,
        "The nearby clock records <b>" +
          fmt(60 * f, 2) +
          " minutes</b> per distant hour.",
        "The dot marks the stationary clock. Its distance is compressed in this schematic.",
      ];
    },
  },
  {
    slug: "pi",
    short: "Throw dots at π",
    field: "Maths",
    kind: "Mathematics",
    title: "Can random dots tell you the value of π?",
    hook: "Scatter dots over a square. Multiply the fraction inside its circle by four. Change the random seed to try a different throw.",
    tags: "Monte Carlo sampling geometry probability math statistics beginner",
    controls: [
      ["Dots", 10, 4000, 10, 300, String],
      ["Random seed", 1, 99, 1, 7, String],
    ],
    preset: ["Throw 4,000 dots", 4000, 7],
    sweep: [0, 10, 4000, 90, "Throw dots"],
    question: "Does every extra dot bring the estimate closer to π?",
    answers: ["Always", "Only on average over many throws"],
    correct: 1,
    answer:
      "A particular estimate can get worse. Across repeated independent samples the typical error shrinks roughly as one over the square root of the sample size.",
    notes:
      "<p>A circle of radius 1 occupies π of the 4 square units in its bounding square. Uniform sampling estimates this area ratio. A seeded pseudorandom generator makes the sequence repeatable. The running estimate is sampled at regular intervals for the plot.</p><p>" +
      link(
        "https://www.nist.gov/itl/sed/statistical-reference-datasets",
        "NIST · more ways to test statistical calculations",
      ) +
      "</p>",
    draw([n, seed]) {
      let rng = random(seed),
        count = 0,
        pts = [],
        dots = ["", ""];
      for (let i = 1; i <= n; i++) {
        let x = 2 * rng() - 1,
          y = 2 * rng() - 1,
          k = +(x * x + y * y <= 1);
        count += k;
        dots[k] +=
          "M" +
          (130 + 110 * x).toFixed(1) +
          " " +
          (132 + 110 * y).toFixed(1) +
          "h.01";
        if (i % Math.ceil(n / 200) === 0 || i === n)
          pts.push([277 + (215 * i) / n, 222 - (45 * 4 * count) / i]);
      }
      return [
        rect(20, 22, 220, 220, grid) +
          dot(130, 132, 110, "#133049") +
          dots
            .map(
              (p, i) =>
                '<path d="' +
                p +
                '" stroke="' +
                (i ? mint : sun) +
                '" stroke-linecap="round" stroke-width="2.6"/>',
            )
            .join("") +
          txt(277, 26, "Running estimate", ink) +
          line(277, 222 - 45 * pi, 492, 222 - 45 * pi, sun, 2, "5 4") +
          path(pts, mint, 2) +
          txt(277, 248, "1 → " + n + " dots", muted),
        "π estimate = 4 × " +
          count +
          " / " +
          n +
          " = <b>" +
          fmt((4 * count) / n, 5) +
          "</b>.",
        "Green dots land inside the circle. The dashed line marks π. The plot runs from 0 to 4.",
      ];
    },
  },
  {
    slug: "detour",
    short: "Cheapest path",
    field: "Computer science",
    kind: "Algorithm",
    title: "When does a longer route get you there faster?",
    hook: "Go from the top left to the bottom right. Entering an ordinary square takes one minute. Change how long the two gold squares take.",
    tags: "pathfinding algorithm Dijkstra graph shortest fastest maze computer science",
    controls: [["Minutes per gold square", 1, 15, 1, 9, (v) => v + " min"]],
    preset: ["Try heavy traffic", 12],
    sweep: [0, 1, 15, 42, "Add traffic"],
    question: "At 12 minutes per gold square, which route takes less time?",
    answers: ["Fewest steps", "Longer detour"],
    correct: 1,
    answer:
      "The detour takes more steps and avoids both delays. With equal costs the two methods can choose the same path.",
    notes:
      "<p>Both grids use Dijkstra’s algorithm with four directions and nonnegative costs. The left search assigns unit cost to every step. The right minimizes total minutes. The start costs zero and a deterministic tie break selects one optimum. There is no live traffic.</p><p>" +
      link(
        "https://www.redblobgames.com/pathfinding/a-star/introduction.html",
        "Red Blob Games · pathfinding",
      ) +
      " · " +
      cc("slowweb", "Explore network delays in Slow Web") +
      "</p>",
    draw([m]) {
      let cells = terrain(m),
        s = "",
        tot = [];
      [false, true].forEach((w, k) => {
        let x = 38 + 255 * k,
          { route, cost } = shortest(cells, w);
        tot.push(cost);
        s += txt(x, 20, w ? "Least time" : "Fewest steps", ink, 18);
        cells.forEach((c, i) => {
          s += rect(
            x + (i % 7) * 27,
            33 + Math.floor(i / 7) * 27,
            25,
            25,
            i === 2 || i === 3 ? sun : c ? grid : "#070e20",
            3,
          );
        });
        let pts = route.map((i) => [
          x + (i % 7) * 27 + 12,
          45 + Math.floor(i / 7) * 27,
        ]);
        s +=
          path(pts, "#132134", 9) +
          path(pts, mint, 4) +
          dot(...pts[0], 5, ink) +
          dot(...pts.at(-1), 5, ink) +
          txt(x, 249, route.length - 1 + " steps · " + cost + " min", mint, 17);
      });
      return [
        s,
        "Planning for time saves <b>" + (tot[0] - tot[1]) + " minutes</b>.",
        "Dark blocks are impassable. Gold squares cost " +
          m +
          " minutes each. The bright line is the chosen route.",
      ];
    },
  },
];
const bySlug = Object.fromEntries(
  [...quantum, ...extra, ...original].map((d) => [d.slug, d]),
);
const sweeps = {
  polarizers: [1, 0, 90, 90, "Rotate middle filter"],
  clocks: [0, 0, 99.9, 120, "Compare speeds"],
  lens: [0, -0.6, 0.6, 120, "Pass behind the lens"],
  circle: [0, 5, 1, 48, "Shrink the loop"],
  warming: [0, 280, 840, 56, "Compare CO₂ steps"],
  charge: [0, 1, 50, 49, "Raise resistance"],
  test: [0, 1, 50, 49, "Change the population"],
  chaos: [1, 2.5, 4, 120, "Sweep the rule"],
};
const related = {
  "double-slit": ["polarizers", "bell", "circle"],
  bell: ["double-slit", "polarizers", "clocks"],
  polarizers: ["double-slit", "bell", "lens"],
  lens: ["gravity-clock", "orbit", "clocks"],
  clocks: ["gravity-clock", "lens", "orbit"],
  "gravity-clock": ["clocks", "lens", "orbit"],
  orbit: ["lens", "gravity-clock", "chaos"],
  circle: ["double-slit", "bell", "orbit"],
  warming: ["charge", "chaos", "test"],
  charge: ["warming", "detour", "polarizers"],
  chaos: ["pi", "warming", "orbit"],
  test: ["pi", "chaos", "bell"],
  pi: ["test", "chaos", "double-slit"],
  detour: ["charge", "pi", "chaos"],
};
export const demos = [
  "double-slit",
  "lens",
  "bell",
  "clocks",
  "gravity-clock",
  "polarizers",
  "circle",
  "orbit",
  "chaos",
  "warming",
  "charge",
  "pi",
  "test",
  "detour",
].map((slug) => ({
  ...bySlug[slug],
  sweep: bySlug[slug].sweep || sweeps[slug],
  related: related[slug],
}));
export function state(d, raw) {
  const parts = typeof raw === "string" ? raw.split(",") : [];
  const parsed = d.controls.map(([, min, max, step, initial], i) => {
    const v = Number(parts[i]);
    return parts[i]?.trim() &&
      Number.isFinite(v) &&
      v >= min &&
      v <= max &&
      Math.abs((v - min) / step - Math.round((v - min) / step)) < 1e-7
      ? +v.toFixed(8)
      : initial;
  });
  return d.normalize ? d.normalize(parsed) : parsed;
}
export { badge, fmt };
// Fraction of a uniform stellar disc hidden by an opaque circular planet.
export function depth(r, d) {
  if (d >= 1 + r) return 0;
  if (d <= 1 - r) return r * r;
  const cos = (x) => Math.acos(Math.min(1, Math.max(-1, x)));
  return (
    (cos((d * d + 1 - r * r) / (2 * d)) +
      r * r * cos((d * d + r * r - 1) / (2 * d * r)) -
      0.5 *
        Math.sqrt(
          Math.max(0, (-d + 1 + r) * (d + 1 - r) * (d - 1 + r) * (d + 1 + r)),
        )) /
    pi
  );
}
demos.push({
  slug: "transit",
  drag: {
    control: 2,
    left: 269,
    right: 497,
    region: [250, 520],
    snap: 0.03,
    prompt: "Drag across the light curve to move the planet.",
  },
  short: "Hide a planet",
  field: "Astronomy",
  kind: "Illustrative model",
  title: "Could you spot a planet by the light it hides?",
  hook: "Slide a planet across a star. The blue curve shows how much light goes missing along its path. Move the path towards the edge until the dip disappears.",
  tags: "exoplanet astronomy transit planet papers Kepler discovery brightness orbit",
  controls: [
    ["Planet radius / star radius", 1, 30, 0.01, 10, (v) => v + "%"],
    ["Path offset", 0, 1.4, 0.01, 0.25, (v) => fmt(v, 2) + " radii"],
    ["Position along path", -1.5, 1.5, 0.01, 0, (v) => fmt(v, 2)],
  ],
  preset: ["Double the default radius", 20, 0.25, 0],
  sweep: [2, -1.5, 1.5, 150, "Cross the star"],
  question:
    "If the entire planet is in front of the star and its radius doubles, how does the dip change?",
  answers: ["It doubles", "It quadruples", "It stays the same"],
  correct: 1,
  answer:
    "The blocked area scales with the square of the radius. Here a 20% radius ratio hides 4% of the light.",
  notes:
    "<p>The model uses the overlap area of two circles divided by the stellar disc area. The star has uniform surface brightness. The planet is opaque and moves at constant projected speed. Real data include limb darkening, noise and other possible causes of dimming. The vertical scale adjusts to the planet size. The horizontal axis measures position in stellar radii.</p><p>" +
    link(
      "https://science.nasa.gov/exoplanets/whats-a-transit/",
      "NASA · transits",
    ) +
    " · " +
    cc("planetpapers", "Explore published discoveries in Planet Papers") +
    "</p>",
  related: ["orbit", "lens", "double-slit"],
  draw([p, b, x]) {
    let r = p / 100,
      f = (t) => depth(r, Math.hypot(t, b)),
      y = (t) => 52 + (145 * f(t)) / (r * r),
      X = (t) => 383 + 76 * t;
    return [
      dot(126, 143, 71, sun) +
        line(19, 143 - b * 71, 233, 143 - b * 71, muted, 1, "4 4") +
        dot(126 + 71 * x, 143 - 71 * b, 71 * r, "#050918") +
        txt(126, 245, "View from Earth", muted, 16, "middle") +
        txt(268, 24, "Light blocked", ice) +
        line(269, 52, 497, 52) +
        line(269, 197, 497, 197) +
        txt(269, 47, "0%", muted, 14) +
        txt(269, 216, fmt((p * p) / 100, 3) + "%", muted, 14) +
        path(
          series(300, (i) => [X(i / 100 - 1.5), y(i / 100 - 1.5)]),
          ice,
        ) +
        dot(X(x), y(x), 6, mint) +
        txt(383, 245, "Position −1.5 to +1.5", muted, 16, "middle"),
      "<b>" +
        fmt(100 * f(x), 3) +
        "%</b> blocked here (" +
        fmt(1e6 * f(x), 0) +
        " parts per million). Deepest dip along this path is " +
        fmt(100 * f(0), 3) +
        "%.",
      "Green marks the current position on the simulated light curve. A deeper dip means less starlight reaches the observer.",
    ];
  },
});
demos.find((d) => d.slug === "orbit").related.unshift("transit");

// One compact circle of a closed string, in units where alpha-prime = 1.
// Only the radius-dependent part of the squared mass is drawn.
export function circleTerms(r, n, w) {
  return [(n / r) ** 2, (w * r) ** 2];
}
demos.push({
  slug: "string-duality",
  short: "String theory",
  field: "Frontier physics",
  kind: "Hypothetical physics",
  title: "Could a large circle and a tiny one give the same answer?",
  hook: "Imagine a closed string that can wrap around an extra circular direction. Change its radius. The second model flips the radius and exchanges momentum with winding. Watch the two totals.",
  tags: "string theory T duality winding compact dimensions quantum gravity momentum Kaluza Klein hypothetical",
  controls: [
    ["Radius in string lengths", 0.25, 4, 0.05, 2, (v) => fmt(v, 2)],
    ["Momentum number n", 0, 5, 1, 1, String],
    ["Winding number w", 0, 5, 1, 2, String],
  ],
  preset: ["Compare 4 and ¼", 4, 2, 1],
  sweep: [0, 0.25, 4, 75, "Change the radius"],
  question:
    "In this model, replace radius 4 by ¼ and exchange n and w. What happens to the sum of these two terms?",
  answers: ["It grows", "It shrinks", "It stays equal"],
  correct: 2,
  answer:
    "The two contributions exchange places. Here 0.25 + 16 and 16 + 0.25 both give 16.25. Try changing the numbers or setting one to zero.",
  notes:
    "<p><strong>The assumption.</strong> Consider a free closed string with one direction compactified on a circle. Momentum around it comes in integer units. A closed string can also wind around it an integer number of times. Here only nonnegative labels are needed because the terms are squared.</p><p><strong>The calculation.</strong> Write the radius R in units of the string length √α′. The displayed dimensionless part of α′M² is (n/R)² + (wR)². Sending R to 1/R and interchanging n and w preserves that sum. At R = 1 the two radii coincide. The bars normalize to the common total so the proportions are easy to see. Read the numbers to compare magnitudes across runs.</p><p><strong>Where it stops.</strong> This is one piece of circle T-duality. A full physical spectrum also includes oscillator terms and constraints such as level matching. The controls illustrate the two contributions without constructing complete allowed states. Equal totals here follow from the assumed equations. They supply no observational evidence that nature has a compact dimension or fundamental strings. Other approaches to quantum gravity can start with entirely different assumptions.</p><p>" +
    link(
      "https://www.damtp.cam.ac.uk/user/dt281/string/string8.pdf",
      "David Tong · string theory lecture notes (PDF)",
    ) +
    " · " +
    link(
      "https://www.cambridge.org/core/books/abs/dbranes/strings-on-circles-and-tduality/A19D1E48A658E3E9C245C17D0478FA65",
      "Cambridge · strings on circles and T-duality",
    ) +
    "</p>",
  related: ["circle", "double-slit", "bell"],
  draw([r, n, w]) {
    const [a, b] = circleTerms(r, n, w),
      sum = a + b;
    let s = "";
    for (const [i, R, N, W] of [
      [0, r, n, w],
      [1, 1 / r, w, n],
    ]) {
      const [p, q] = circleTerms(R, N, W),
        y = 65 + 128 * i,
        rad = 12 + 9 * R;
      s +=
        '<circle cx="61" cy="' +
        y +
        '" r="' +
        rad +
        '" fill="none" stroke="' +
        ice +
        '" stroke-width="2" stroke-dasharray="5 4"/>';
      if (W > 0)
        s += path(
          series(240, (j) => {
            const t = (j * pi) / 120;
            return [
              61 + rad * Math.cos(W * t),
              y + rad * Math.sin(W * t) + 6 * Math.cos(t),
            ];
          }),
          sun,
          2,
        );
      s += txt(
        125,
        y - 32,
        "R = " + fmt(R, 3) + "    ·    n = " + N + "    ·    w = " + W,
        ink,
        18,
      );
      s +=
        rect(125, y - 14, 369, 21, grid) +
        rect(125, y - 14, sum ? (369 * p) / sum : 0, 21, mint, 0) +
        rect(
          125 + (sum ? (369 * p) / sum : 0),
          y - 14,
          sum ? (369 * q) / sum : 0,
          21,
          sun,
          0,
        );
      s += txt(
        125,
        y + 36,
        fmt(p, 3) + " + " + fmt(q, 3) + " = " + fmt(p + q, 3),
        ink,
        17,
      );
    }
    return [
      s,
      "Both sums are <b>" +
        fmt(sum, 4) +
        "</b>. " +
        (r === 1
          ? "You found the radius that maps to itself."
          : "Try a radius of 1."),
      "Green = momentum term. Gold = winding term. Each bar shows shares of its own sum. The loop sketches exaggerate small radii. Values are dimensionless and rounded.",
    ];
  },
});
demos.find((d) => d.slug === "circle").related.unshift("string-duality");
export function deal(items, seed, size = 5) {
  const pool = items.slice(),
    rand = random(seed);
  for (let i = pool.length - 1; i > 0; i--) {
    let j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, size);
}
// Single-wavelength toy model. The visitor picks a fictional transmission per
// 100 DU to isolate column amount from wavelength, scattering and sun angle.
export function transmission(du, percent) {
  return (percent / 100) ** (du / 100);
}
demos.push({
  slug: "absorption",
  short: "Light through ozone",
  field: "Earth science",
  kind: "Illustrative model",
  title:
    "If one layer lets half the light through, what do three layers let through?",
  hook: "Send a beam through an imaginary absorbing column. Change the amount of ozone and how much light passes through each 100 Dobson units (DU).",
  tags: "atmosphere chemistry absorption ozone ultraviolet sunlight Beer Lambert law optical depth exponential",
  controls: [
    ["Ozone column", 0, 500, 1, 200, (v) => v + " DU"],
    ["Assumed transmission per 100 DU", 10, 100, 1, 50, (v) => v + "%"],
  ],
  preset: ["Try 300 DU", 300, 50],
  sweep: [0, 0, 500, 100, "Thicken the column"],
  question:
    "If each 100 DU lets 50% of the incoming light through, how much of the original beam gets through 300 DU?",
  answers: ["0%", "12.5%", "16.7%"],
  correct: 1,
  answer:
    "Each step halves what remains. The beam goes from 100% to 50%, then 25%, then 12.5%.",
  related: ["polarizers", "warming", "transit"],
  notes:
    "<p><strong>What is measured?</strong> Dobson units describe the amount of ozone in a column. A column of 300 DU would form a 3 mm layer of pure ozone if compressed to standard temperature and pressure. Atmospheric ozone is spread over altitude.</p><p><strong>What is assumed?</strong> At one wavelength, ideal Beer–Lambert attenuation gives transmission T = f raised to the power (column DU / 100), where f is the chosen fraction per 100 DU. The drawing divides the column into equal amounts for illustration. The slider is hypothetical and represents no particular wavelength. Real transmission depends on wavelength, path, scattering and other constituents. This cannot estimate the UV index or safe exposure time. Ozone depletion and greenhouse warming involve different processes.</p><p>" +
    link(
      "https://ozonewatch.gsfc.nasa.gov/facts/dobson_NH.html",
      "NASA Ozone Watch · Dobson units",
    ) +
    " · " +
    link(
      "https://goldbook.iupac.org/terms/view/B00626",
      "IUPAC · Beer–Lambert law",
    ) +
    " · " +
    cc(
      "datadrawer/?card=ozone-column",
      "See the Antarctic measurements in Data Drawer",
    ) +
    "</p>",
  draw([du, f]) {
    let s = txt(22, 24, "Light remaining after each step", muted, 17),
      n = Math.floor(du / 100),
      ends = Array.from({ length: n + 1 }, (_, i) => i * 100);
    if (du % 100) ends.push(du);
    ends.forEach((x, i) => {
      const y = 55 + i * 35,
        t = transmission(x, f);
      s +=
        txt(14, y + 5, x + " DU", ink, 16) +
        rect(91, y - 8, 319, 16, grid) +
        rect(91, y - 8, 319 * t, 16, sun) +
        txt(508, y + 5, fmt(100 * t, 2) + "%", mint, 16, "end");
    });
    return [
      s,
      "<b>" +
        fmt(100 * transmission(du, f), 3) +
        "%</b> of the beam gets through the model column.",
      "Every bar uses the same scale. The top bar is the incoming light. Transmission is an illustrative assumption.",
    ];
  },
});
demos.find((d) => d.slug === "polarizers").related.push("absorption");

// Schwarzschild temperature at infinity. The slider spans twenty orders of magnitude.
export const backgroundK = 2.725;
export const hawkingK = (logMass) => 6.17e-8 * 10 ** -logMass;
const powers = (n) =>
  String(n)
    .split("")
    .map((c) => (c === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]))
    .join("");
const scaleNumber = (v) => {
  if (v >= 0.01 && v < 10000)
    return Number(v.toPrecision(4)).toLocaleString("en-CA", {
      maximumSignificantDigits: 4,
    });
  const [m, e] = v.toExponential(2).split("e");
  return Number(m) + " × 10" + powers(+e);
};
demos.push({
  slug: "hawking",
  drag: {
    control: 0,
    left: 82,
    right: 482,
    prompt: "Drag across the graph to change the mass.",
  },
  short: "Hawking radiation",
  field: "Frontier physics",
  kind: "Theoretical prediction",
  title: "Can a black hole be warmer than the night sky?",
  hook: "Shrink the black hole. Watch its predicted temperature climb past the faint microwave glow left over from the Big Bang.",
  tags: "Stephen Hawking radiation thermodynamics cosmic microwave background evaporation quantum gravity black holes",
  controls: [["Mass in Suns", -10, 10, 0.01, 0, (x) => scaleNumber(10 ** x)]],
  examples: [
    ["Sun’s mass", 0],
    ["Earth’s mass", -5.52],
    ["Moon’s mass", -7.43],
  ],
  preset: ["Try a tiny black hole", -9],
  sweep: [0, 2, -10, 110, "Shrink the black hole"],
  question:
    "A hypothetical hole has one billionth of the Sun’s mass. How warm does Hawking’s formula predict it will be?",
  answers: ["Almost zero", "About 62 K", "Millions of kelvin"],
  correct: 1,
  answer:
    "About 62 kelvin. Halve the mass and the temperature doubles. Even this tiny example is still very cold by everyday standards.",
  notes:
    "<p>Hawking predicted thermal radiation from a black hole. For an isolated, uncharged, non-spinning hole, a distant observer gets T = ℏc³/(8πGkᵦM), about 6.17 × 10⁻⁸ kelvin divided by mass in Suns. The temperature describes the radiation from the hole itself. Gas around it can be much hotter.</p><p>Both scales are logarithmic. Equal steps multiply by the same factor. The animation compares hypothetical masses, with no elapsed time. The dashed line is today’s cosmic microwave background, about 2.725 K. Comparing temperatures alone leaves out incoming matter and other light. Hawking radiation from an astronomical black hole has yet to be directly detected. The small masses here are hypothetical. The comparison buttons round to the nearest slider step. One lunar mass is about 3.70 × 10⁻⁸ Suns.</p><p>" +
    link("https://doi.org/10.1007/BF02345020", "Hawking’s 1975 calculation") +
    " · " +
    link(
      "https://science.nasa.gov/svs/cobe-celebrates-35th-launch-anniversary/",
      "NASA’s COBE measurement",
    ) +
    " · " +
    link(
      "https://science.nasa.gov/wp-content/uploads/2023/09/Modeling-the-Sun-Earth-Moon-System.pdf",
      "NASA mass comparisons (PDF)",
    ) +
    "</p>",
  related: ["gravity-clock", "lens", "string-duality"],
  draw([m]) {
    const T = hawkingK(m),
      X = (v) => 82 + 20 * v + 200,
      Y = (t) => 42 + (3 - Math.log10(t)) * 8.2;
    let s = txt(82, 23, "Predicted temperature (K)", ink, 17);
    for (const e of [2, -3, -8, -13, -17])
      s +=
        line(82, Y(10 ** e), 482, Y(10 ** e)) +
        txt(70, Y(10 ** e) + 5, "10" + powers(e), muted, 17, "end");
    for (const e of [-10, -5, 0, 5, 10])
      s +=
        line(X(e), 40, X(e), 211) +
        txt(X(e), 231, e === 0 ? "1" : "10" + powers(e), muted, 17, "middle");
    const y = Y(backgroundK);
    s +=
      line(82, y, 482, y, sun, 2, "7 5") +
      txt(480, y - 8, "Microwave sky · 2.725 K", sun, 16, "end") +
      line(82, Y(hawkingK(-10)), 482, Y(hawkingK(10)), mint, 3) +
      line(X(m), Y(T), X(m), 211, ice, 1.5, "3 4") +
      dot(X(m), Y(T), 10, "#142339") +
      dot(X(m), Y(T), 7, mint) +
      txt(282, 258, "Mass in Suns", ink, 17, "middle");
    return [
      s,
      "<b>" +
        scaleNumber(T) +
        " K</b> · " +
        (Math.abs(T / backgroundK - 1) < 0.02
          ? "Almost the same temperature as the microwave sky."
          : T > backgroundK
            ? "Warmer than the microwave sky."
            : "Colder than the microwave sky.") +
        (m < -5
          ? " This hole has about " +
            scaleNumber(10 ** m / 3.7e-8) +
            " times the Moon’s mass."
          : ""),
      "Move left for a smaller mass. Each labelled step to the right multiplies mass by 100,000. The dot marks your black hole.",
    ];
  },
});

// Two flavours in vacuum. Distance in km, energy in GeV, mass splitting in eV².
export const changed = (km, energy, angle) =>
  Math.sin((2 * angle * pi) / 180) ** 2 *
  Math.sin((1.267 * 0.0025 * km) / energy) ** 2;
demos.push({
  slug: "neutrinos",
  drag: {
    control: 0,
    left: 48,
    right: 320,
    region: [0, 334],
    prompt: "Drag across the curves to move the detector.",
  },
  short: "Changing neutrinos",
  field: "Quantum physics",
  kind: "Illustrative model",
  title: "Where did the missing neutrinos go?",
  hook: "Imagine a beam that starts with one kind of neutrino. Slide the detector farther away. A second kind appears, then fades again.",
  tags: "neutrino oscillations solar flavour flavor particle physics quantum mixing",
  controls: [
    ["Detector distance", 0, 1000, 1, 200, (x) => fmt(x, 0) + " km"],
    ["Beam energy", 0.5, 2, 0.05, 1, (x) => fmt(x, 2) + " GeV"],
    ["Mixing angle", 0, 45, 1, 45, (x) => x + "°"],
  ],
  preset: ["Look at 500 km", 500, 1, 45],
  sweep: [0, 0, 1000, 120, "Move the detector"],
  question:
    "At 500 km with 1 GeV energy and a 45° mixing angle, which flavour would you mostly detect?",
  answers: ["The original", "The other one", "An even split"],
  correct: 1,
  answer:
    "Nearly all would be the other flavour. Move on to 1,000 km and the original comes back. Double the energy and the peaks move twice as far apart.",
  notes:
    "<p>Experiments have established that neutrinos change flavour. Here each detection gives one of two outcomes. The dots show rounded expected shares across many trials. The curves give probabilities at different possible detector locations. They do not track an individual particle between measurements.</p><p>For two flavours travelling in vacuum the chance of a change is sin²(2θ) × sin²(1.267 Δm² L/E). The mixing angle θ sets the height. The ratio of distance L (km) to energy E (GeV) sets the phase. We fix an illustrative squared mass difference Δm² of 0.0025 eV². Real neutrinos have three active flavours. Solar neutrinos span energies, travel much farther and experience matter effects. This teaching beam uses different conditions from Sudbury’s solar observations.</p><p>" +
    link(
      "https://webhome.phy.duke.edu/~schol/sk_intro/sk_intro4_06.pdf",
      "Duke lecture on oscillations (PDF)",
    ) +
    " · " +
    link("https://www.snolab.ca/about/about-snolab/", "SNOLAB history") +
    "</p>",
  related: ["double-slit", "bell", "hawking"],
  draw([km, E, a]) {
    const P = (l) => changed(l, E, a),
      n = Math.round(100 * P(km)),
      X = (l) => 48 + l * 0.272,
      Y = (p) => 211 - 162 * p;
    let s =
      txt(16, 24, "Chance at each distance", ink, 17) +
      txt(419, 24, "Out of 100", ink, 17, "middle");
    for (let v of [0, 0.5, 1])
      s +=
        line(48, Y(v), 320, Y(v)) +
        txt(43, Y(v) + 5, 100 * v + "%", muted, 14, "end");
    for (let l of [0, 250, 500, 750, 1000])
      s += txt(X(l), 231, l, muted, 15, "middle");
    s +=
      txt(184, 255, "Detector distance (km)", muted, 16, "middle") +
      path(
        series(300, (i) => [X((i * 10) / 3), Y(1 - P((i * 10) / 3))]),
        ice,
        2.5,
        "6 5",
      ) +
      path(
        series(300, (i) => [X((i * 10) / 3), Y(P((i * 10) / 3))]),
        sun,
        3,
      ) +
      line(X(km), 42, X(km), 213, ink, 1.5) +
      dot(X(km), Y(P(km)), 6, sun);
    for (let i = 0; i < 100; i++) {
      let x = 352 + 15 * (i % 10),
        y = 54 + 16 * Math.floor(i / 10);
      s += i < n ? dot(x, y, 5.7, sun) : rect(x - 5, y - 5, 10, 10, ice, 1);
    }
    s +=
      txt(419, 230, n + " other", sun, 16, "middle") +
      txt(419, 251, 100 - n + " original", ice, 16, "middle");
    return [
      s,
      "At <b>" +
        fmt(km, 0) +
        " km</b>, the chance of detecting the other flavour is <b>" +
        fmt(100 * P(km), 1) +
        "%</b>.",
      "Gold circles and the solid curve show the other flavour. Blue squares and the dashed curve show the original. Counts are expected averages rounded to 100 detections.",
    ];
  },
});
for (const [slug, more] of [
  ["gravity-clock", "hawking"],
  ["double-slit", "neutrinos"],
  ["bell", "neutrinos"],
])
  demos.find((d) => d.slug === slug).related.unshift(more);

// Axis positions are in the diagram's own viewBox, including when the SVG is letterboxed.
export function axisValue(d, x) {
  const { control, left, right, snap = 0 } = d.drag;
  const [, min, max, step] = d.controls[control];
  const fraction = Math.min(1, Math.max(0, (x - left) / (right - left)));
  const value = min + step * Math.round((fraction * (max - min)) / step);
  return Math.abs(value) <= snap ? 0 : +value.toFixed(8);
}

import {
  limit,
  gates,
  program,
  presets,
  bits,
  evolve,
  norm,
  parity,
  recovery,
  correction,
  logicalError,
  transfer,
  groverChance,
  bestRound,
} from "./quantum.mjs";
const computing = "Quantum computing",
  model = "Illustrative model";
const percent = (x) => fmt(x * 100, 1) + "%";
const fieldHeading = (x, y, t, c = ink) => txt(x, y, t, c, 17, "middle");
const qLinks = (pairs) =>
  "<p>" + pairs.map(([url, title]) => link(url, title)).join(" · ") + "</p>";
const startCircuit = presets["First qubit"];
demos.push({
  slug: "quantum-computer",
  short: "Quantum computer",
  field: computing,
  kind: model,
  title: "Can you make three qubits agree?",
  hook: "You have a tiny simulated quantum computer. Each qubit gives a 0 or 1 when measured. Try 100 shots, then link the qubits and watch which results disappear.",
  tags: "quantum computer simulator circuits gates Hadamard Qubit CNOT GHZ Bell states interference measurement phase shots binary programming",
  controls: [
    ["Pause after gate", 0, limit, 1, 1, (x) => String(x)],
    ...Array.from({ length: limit }, (_, i) => [
      "Gate " + (i + 1),
      0,
      gates.length - 1,
      1,
      startCircuit[i + 1],
      (id) => gates[id].label,
    ]),
  ],
  normalize: (v) => program(v.slice(1), v[0]),
  preset: ["Link A and B", ...presets["Entangled pair"]],
  sweep: [0, 0, limit, limit, "Replay gates"],
  question:
    "After H on A and a controlled flip from A to B, which results can appear? Read the bits in order A, B, C.",
  answers: ["000 or 110", "000 or 111", "All eight"],
  correct: 0,
  answer:
    "C stays at zero. A and B are now entangled. Each looks random on its own, but their bits always match in this measurement. Matching counts alone cannot establish entanglement.",
  related: ["error-correction", "teleportation", "grover", "bell"],
  notes:
    "<p>This browser simulates three ideal qubits starting in 000. Read A, B, C from left to right. Each column applies one reversible operation, called a gate. The eight complex amplitudes describe the joint state. Squaring each magnitude gives the probability of its bit string when measured in the computational basis. A phase arrow shows the angle of an amplitude. Only differences in phase affect later interference.</p><p>Each simulated shot prepares the circuit again up to the selected step and samples once. The counts fluctuate. The exact bars come from the calculated state. There is no device connection, environmental noise or automatic measurement between gates. Shared links store gates and the selected step. Counts stay in this tab and clear when the state changes.</p><p>The target is the positive GHZ state (|000⟩ + |111⟩)/√2. A 50/50 histogram alone cannot distinguish it from the version with a minus sign or from ordinary correlated bits. The simulator can inspect the full state and checks the squared overlap with that target. On hardware you would need additional measurement settings.</p><p>For a small search, load “Search for 11”. A and B encode four possibilities, C stays at zero. CZ marks 11 by changing its phase. The remaining gates implement inversion about the mean up to a global phase. Step through and watch 110 become certain.</p>" +
    qLinks([
      [
        "https://cs.uwaterloo.ca/~watrous/Papers/IntroductionQuantumCircuits.pdf",
        "John Watrous at Waterloo · quantum circuits (PDF)",
      ],
      [
        "https://cs.uwaterloo.ca/~watrous/QC-notes/QC-notes.12.pdf",
        "Grover search (PDF)",
      ],
    ]),
  draw(v, counts) {
    const s = evolve(v),
      total = counts?.reduce((a, b) => a + b, 0) || 0;
    let pic =
      txt(14, 21, "ABC", muted, 16) +
      txt(74, 21, "Exact chance", mint, 16) +
      txt(397, 21, "Phase", muted, 16, "middle") +
      txt(503, 21, "Counts", sun, 16, "end");
    const possible = [];
    s.forEach((a, i) => {
      const p = norm(a),
        y = 43 + 29 * i,
        b = bits(i);
      pic +=
        txt(15, y + 6, b, ink, 18) +
        rect(74, y - 8, 204, 15, grid, 4) +
        txt(352, y + 5, percent(p), ink, 16, "end") +
        txt(501, y + 5, total ? String(counts[i]) : "–", sun, 17, "end");
      if (p > 1e-25) {
        possible.push(b);
        const angle = Math.atan2(a[1], a[0]),
          x = 397 + 10 * Math.cos(angle),
          dy = y - 10 * Math.sin(angle);
        pic +=
          rect(74, y - 8, 204 * p, 15, mint, 4) +
          dot(397, y, 12, grid) +
          line(397, y, x, dy, ice, 2.5) +
          dot(x, dy, 3.3, ink);
      }
      if (total && counts[i])
        pic += line(74, y + 10, 74 + (204 * counts[i]) / total, y + 10, sun, 3);
    });
    const last = v[0] ? gates[v[v[0]]].label : "Start";
    return [
      pic,
      "<b>" +
        last +
        "</b> · " +
        (possible.length === 1
          ? possible[0] + " is certain."
          : "Possible results include " +
            possible.slice(0, 4).join(", ") +
            (possible.length > 4
              ? " and " + (possible.length - 4) + " more"
              : "") +
            ".") +
        (total ? " Measured " + fmt(total, 0) + " times." : ""),
      "Green bars predict the results. Gold marks show your sample. The little hands show phase. Try “Phase trick” and step through it.",
    ];
  },
});
const fixes = ["Do nothing", "Apply X", "Apply Z", "Apply X and Z"],
  two = (i) => bits(i).slice(1);
demos.push({
  slug: "teleportation",
  short: "Teleport a qubit",
  field: computing,
  kind: model,
  title: "Can you teleport a state with just two ordinary bits?",
  hook: "Alice and Bob already share an entangled pair. Alice measures her two qubits and sends two bits. Use her message to restore the original state on Bob’s side.",
  tags: "quantum teleportation Bell pair classical communication no cloning Bloch sphere correction photons",
  controls: [
    ["Input tilt", 0, 180, 5, 65, (x) => x + "°"],
    ["Input phase", 0, 355, 5, 35, (x) => x + "°"],
    ["Alice’s message", 0, 3, 1, 1, two],
    ["Bob’s correction", 0, 3, 1, 0, (x) => fixes[x]],
  ],
  preset: ["Decode 11", 65, 35, 3, 3],
  sweep: [2, 0, 3, 3, "Try all messages"],
  delay: 900,
  question:
    "If the two bits from Alice arrive late, can Bob read the unknown input state early?",
  answers: ["Yes, instantly", "Only half the time", "No"],
  correct: 2,
  answer:
    "Each message occurs with probability ¼. Until the message arrives, averaging over the four possibilities leaves Bob with no information about the input. Teleportation still needs ordinary communication.",
  notes:
    "<p>We assume a perfect shared Bell pair and the standard teleportation circuit. Alice’s measurement consumes the original state. The left bars are a reference kept by this simulator. The right bars show Bob’s state conditional on the selected message, information a real Bob lacks until that message arrives.</p><p>For input cos(θ/2)|0⟩ + exp(iφ) sin(θ/2)|1⟩, the Bloch vector is (sin θ cos φ, sin θ sin φ, cos θ). For bits a,b Bob receives Xᵇ Zᵃ applied to the input. Undo X for the second bit and Z for the first. Overall phase is irrelevant. The match is pure-state fidelity (1 + input · output)/2. Some special states can match by accident. Test another tilt and phase.</p>" +
    qLinks([
      [
        "https://cs.uwaterloo.ca/~watrous/QC-notes/QC-notes.04.pdf",
        "Waterloo lecture · teleportation (PDF)",
      ],
    ]),
  related: ["quantum-computer", "bell", "error-correction"],
  draw(v) {
    const { input, output, fidelity } = transfer(v);
    let s =
      fieldHeading(120, 24, "Original reference", mint) +
      fieldHeading(400, 24, "Bob after correction", ice) +
      fieldHeading(260, 66, "Alice sends", muted) +
      txt(260, 107, two(v[2]), sun, 34, "middle") +
      line(221, 125, 299, 125, sun, 2) +
      path(
        [
          [291, 119],
          [299, 125],
          [291, 131],
        ],
        sun,
        2,
      ) +
      fieldHeading(260, 158, "1 in 4", muted);
    for (const [arr, x, c] of [
      [input, 120, mint],
      [output, 400, ice],
    ]) {
      s +=
        line(x, 42, x, 195, muted) +
        txt(x - 75, 219, "−1", muted, 15, "middle") +
        txt(x, 219, "0", muted, 15, "middle") +
        txt(x + 75, 219, "+1", muted, 15, "middle");
      arr.forEach((a, i) => {
        const y = 68 + i * 49;
        s +=
          txt(x - 103, y + 6, "XYZ"[i], ink, 18) +
          line(x - 75, y, x + 75, y, grid, 13) +
          line(x, y, x + 75 * a, y, c, 13) +
          dot(x + 75 * a, y, 5, ink);
      });
    }
    return [
      s + fieldHeading(260, 252, fixes[v[3]], sun),
      "<b>" +
        percent(fidelity) +
        " match.</b> " +
        (fidelity > 1 - 1e-9
          ? "The state is restored for this input. Change the input to check your rule."
          : "Use Alice’s bits to decide which correction to apply."),
      "Match the three signed bars. They describe the qubit along three measurement axes. Bob’s bars show the branch you selected. Without Alice’s message all four branches average to zero.",
    ];
  },
});
const errors = [
  "None",
  "C",
  "B",
  "B and C",
  "A",
  "A and C",
  "A and B",
  "All three",
];
demos.push({
  slug: "error-correction",
  short: "Fix a quantum error",
  field: computing,
  kind: model,
  title: "Can you fix a qubit without reading its value?",
  hook: "One logical qubit is spread across three wires. Flip a wire, read the two agreement checks and choose a repair. Then try fooling the same checks with two flips.",
  tags: "Sisi Zhou quantum computer noise repetition code parity error correction syndrome logical physical qubit",
  controls: [
    ["Injected bit flips", 0, 7, 1, 2, (x) => errors[x]],
    ["Your repair", 0, 3, 1, 0, (x) => recovery[x]],
    ["Flip chance per wire", 0, 100, 1, 10, (x) => x + "%"],
  ],
  preset: ["Two flips mimic one", 5, 2, 10],
  sweep: [2, 0, 100, 80, "Compare error rates"],
  question:
    "If A and C both flip, which single flip produces the same disagreement pattern?",
  answers: ["A", "B", "C"],
  correct: 1,
  answer:
    "Both neighbouring pairs disagree in either case. The usual repair flips B. With A and C already flipped that swaps the two logical basis states. Try injecting just B and keep the same repair.",
  notes:
    "<p>The three-qubit repetition code encodes α|0⟩ + β|1⟩ as α|000⟩ + β|111⟩. The checks measure whether A and B agree and whether B and C agree. They reveal the error pattern up to a possible flip of all three wires, while leaving the logical amplitudes undisclosed. This is one encoded state. It does not create three independent copies.</p><p>The left side follows the errors you chose. The right side averages over independent bit flips of probability p, assuming ideal checks and the standard single-error repair. It ignores your manual choice. Two or three errors cause a logical flip, with probability 3p²(1−p) + p³. The code helps for 0 &lt; p &lt; ½. Phase errors, faulty checks and correlated noise need more sophisticated treatment.</p>" +
    qLinks([
      [
        "https://cs.uwaterloo.ca/~watrous/QC-notes/QC-notes.16.pdf",
        "Waterloo lecture · error correction (PDF)",
      ],
    ]),
  related: ["quantum-computer", "teleportation", "grover"],
  draw([mask, fix, r]) {
    const syndrome = parity(mask),
      after = mask ^ correction[fix],
      p = r / 100,
      q = logicalError(p);
    let s =
      txt(12, 23, "This trial", mint) +
      txt(262, 23, "Many trials · usual repair", ice);
    ["A", "B", "C"].forEach((w, i) => {
      const x = 47 + 75 * i,
        flip = mask & (4 >> i);
      s +=
        dot(x, 69, 24, flip ? sun : grid) +
        txt(x, 76, w, flip ? "#142339" : ink, 20, "middle") +
        txt(
          x,
          117,
          flip ? "Flipped" : "Clear",
          flip ? sun : muted,
          15,
          "middle",
        );
    });
    for (const [i, label] of ["A vs B", "B vs C"].entries()) {
      const fail = syndrome & (2 >> i),
        y = 162 + 35 * i;
      s +=
        txt(16, y, label, muted) +
        txt(111, y, fail ? "Different" : "Same", fail ? sun : mint);
    }
    s += txt(16, 243, recovery[fix], ink);
    for (const [i, [label, v, c]] of [
      ["Single wire", p, ice],
      ["Encoded", q, mint],
    ].entries()) {
      const y = 73 + 83 * i;
      s +=
        txt(262, y, label, ink) +
        txt(507, y, percent(v), c, 17, "end") +
        rect(262, y + 13, 245, 20, grid);
      if (v) s += rect(262, y + 13, 245 * v, 20, c);
    }
    s += txt(262, 243, "Chance of a bit flip", muted);
    return [
      s,
      after === 0
        ? "<b>Restored.</b> The error and your repair cancel."
        : after === 7
          ? "<b>The wires agree, but the logical bit flipped.</b> Zero and one have swapped. The checks can miss this."
          : "<b>Still different.</b> At least one pair disagrees after your repair.",
      "Left checks are taken before your repair. Right bars use the usual automatic repair over many trials. Changing the noise rate only changes those bars.",
    ];
  },
});
demos.push({
  slug: "grover",
  short: "Grover search",
  field: computing,
  kind: model,
  title: "Can a quantum search run for too long?",
  hook: "One answer is marked. Each round changes its chance of being measured. Find a bright peak, then take one more step.",
  tags: "Grover algorithm amplitude amplification search oracle quantum speedup Gilles Brassard Montréal",
  controls: [
    [
      "Possible answers",
      2,
      6,
      1,
      4,
      (x) => 2 ** x + " answers · " + x + " qubits",
    ],
    ["Search rounds", 0, 16, 1, 0, String],
  ],
  preset: ["Try four rounds", 4, 4],
  sweep: [1, 0, 16, 16, "Run the search"],
  delay: 480,
  drag: {
    control: 1,
    left: 48,
    right: 492,
    prompt: "Tap a round or drag across the curve.",
  },
  question:
    "With 16 possibilities and one marked answer, what happens on going from three rounds to four?",
  answers: ["It gets more likely", "It gets less likely", "It stays the same"],
  correct: 1,
  answer:
    "Success falls from about 96% to 58%. Each round rotates the state. Continuing past a peak can rotate it away from the answer again.",
  notes:
    "<p>Start with equal amplitudes over N possibilities and exactly one marked item. An oracle changes the sign of the marked amplitude. Reflection about the mean then redistributes amplitude. With sin θ = 1/√N, the success probability after k rounds is sin²((2k+1)θ). Only integer rounds are possible. Lines connect those points for readability.</p><p>Each point represents a fresh run measured after that many rounds. In the ideal query model the first peak takes roughly π√N/4 oracle calls. Building the oracle and implementing the operations can also be expensive. This plot uses the exact formula. Try “Search for 11” in the circuit builder to step through the four-item version.</p>" +
    qLinks([
      [
        "https://cs.uwaterloo.ca/~watrous/QC-notes/QC-notes.12.pdf",
        "Waterloo lecture · Grover search (PDF)",
      ],
      [
        "https://arxiv.org/abs/quant-ph/0005055",
        "Brassard, Høyer, Mosca and Tapp · amplitude amplification",
      ],
    ]),
  related: ["quantum-computer", "error-correction", "double-slit"],
  draw([b, k]) {
    const n = 2 ** b,
      X = (i) => 48 + (444 * i) / 16,
      Y = (p) => 210 - 159 * p,
      P = (i) => groverChance(n, i),
      pts = series(16, (i) => [X(i), Y(P(i))]);
    let s = txt(48, 23, "Chance of measuring the marked answer", mint);
    for (const v of [0, 0.5, 1])
      s +=
        line(48, Y(v), 492, Y(v)) +
        txt(42, Y(v) + 5, 100 * v + "%", muted, 15, "end");
    for (let i = 0; i <= 16; i += 2)
      s += txt(X(i), 232, i, muted, 16, "middle");
    s +=
      line(48, Y(1 / n), 492, Y(1 / n), ice, 2, "4 5") +
      path(pts, mint) +
      pts.map(([x, y]) => dot(x, y, 4, mint)).join("") +
      line(X(k), 43, X(k), 210, sun, 1.5) +
      dot(X(k), Y(P(k)), 8, sun) +
      fieldHeading(270, 258, "Search rounds", muted);
    return [
      s,
      "<b>" +
        percent(P(k)) +
        " success</b> after " +
        k +
        " rounds. A single uniform guess gives " +
        percent(1 / n) +
        ".",
      "Gold marks your stopping point. Green dots are possible stopping times. The dashed line is one random guess.",
    ];
  },
});
for (const [k, next] of [
  ["bell", "quantum-computer"],
  ["double-slit", "quantum-computer"],
  ["polarizers", "teleportation"],
  ["detour", "grover"],
])
  demos.find((d) => d.slug === k).related.unshift(next);
