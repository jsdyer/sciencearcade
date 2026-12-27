import {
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
} from "./drawing.mjs";
import {
  aberration,
  doppler,
  barrier,
  inspiral,
  photons,
  tally,
} from "./physics.mjs";
import { galaxyDemo } from "./galaxies.mjs";
const model = "Illustrative model",
  mid = (x, y, t, c = ink, n = 17) => txt(x, y, t, c, n, "middle"),
  pct = (p) =>
    p > 0 && p < 0.0001
      ? (100 * p).toExponential(1) + "%"
      : fmt(100 * p, 2) + "%";
const tunnel = {
  slug: "tunnelling",
  short: "Quantum tunnelling",
  field: "Quantum physics",
  kind: "Tested result",
  title: "Can an electron get through a barrier it can’t climb?",
  hook: "The electron has less energy than the top of the barrier. Send a batch anyway. Then drag the gold edge a fraction of a nanometre and try again.",
  tags: "tunneling tunnel quantum mechanics wave probability electron potential barrier transmission reflection resonance",
  controls: [
    ["Barrier width", 0, 1, 0.01, 0.24, (x) => fmt(x, 2) + " nm"],
    ["Electron energy", 0.5, 8, 0.1, 2, (x) => fmt(x) + " eV"],
    ["Barrier height", 1, 8, 0.1, 4, (x) => fmt(x) + " eV"],
  ],
  drag: {
    control: 0,
    left: 159,
    right: 431,
    prompt: "Drag the right edge of the barrier to change its width.",
  },
  sweep: [0, 0, 1, 100, "Thicken the barrier"],
  preset: ["Double the starting width", 0.48, 2, 4],
  examples: [
    ["No barrier width", 0, 2, 4],
    ["Exactly at the top", 0.24, 4, 4],
    ["Above the barrier", 0.31, 6, 2],
  ],
  question:
    "Below the barrier top, what happens to the chance of transmission when you double the starting width?",
  answers: [
    "It roughly halves",
    "It falls by much more than half",
    "It stays the same",
  ],
  correct: 1,
  answer:
    "At 2 eV facing a 4 eV barrier, increasing the width from 0.24 to 0.48 nm takes transmission from about 12% to less than 1%.",
  related: ["double-slit", "quantum-computer", "absorption"],
  notes:
    '<p>This is the exact transmission probability for a nonrelativistic electron with one energy incident on a one-dimensional rectangular potential. The electron has the same energy on the far side. The diagram is an energy profile. It does not trace a path through the barrier or assign a crossing time.</p><p>Below height V, T = 1 / [1 + V² sinh²(κL) / (4E(V − E))], with κ = √(2m(V − E))/ℏ and width L. Above the top the wave oscillates inside, so transmission can peak at particular widths. At equality we use the continuous limit. Each trial samples the same probability independently. The two sides are otherwise identical.</p><p><a href="https://openstax.org/books/university-physics-volume-3/pages/7-6-the-quantum-tunneling-of-particles-through-potential-barriers">OpenStax · potential barriers</a></p>',
  draw([w, e, h]) {
    const t = barrier(e, h, w),
      x = 159 + w * 272,
      y = 167 - 14 * h,
      ey = 167 - 14 * e;
    let s =
      txt(15, 23, "Electron energy " + fmt(e) + " eV", mint) +
      txt(501, 23, "Barrier " + fmt(h) + " eV", sun, 17, "end");
    s +=
      rect(159, y, x - 159, 167 - y, "#664c37", 0) +
      path(
        [
          [14, 167],
          [159, 167],
          [159, y],
          [x, y],
          [x, 167],
          [506, 167],
        ],
        sun,
        3,
      );
    s +=
      line(16, ey, 506, ey, mint, 2, "6 5") +
      dot(73, ey, 6, mint) +
      path(
        [
          [95, ey - 6],
          [106, ey],
          [95, ey + 6],
        ],
        mint,
        3,
      ) +
      dot(x, y, 7, sun);
    s +=
      mid(295, 189, fmt(w, 2) + " nm", sun) +
      rect(16, 204, 488, 14, grid) +
      rect(16, 204, 488 * t, 14, mint, 2);
    s +=
      txt(16, 246, pct(t) + " through", mint, 19) +
      txt(504, 246, pct(1 - t) + " reflected", muted, 17, "end");
    return [
      s,
      "<b>" +
        pct(t) +
        " get through on average.</b> " +
        (!w
          ? "At zero width there is no barrier."
          : e < h
            ? "Classically none would cross. Quantum mechanics gives a nonzero chance."
            : e === h
              ? "Even at the top some electrons reflect."
              : "Above the top, changing width can make transmission rise and fall."),
      "Height represents energy. The dashed line marks the incoming energy. The lower bar shows the exact chance of transmission.",
    ];
  },
};

const stars = Array.from({ length: 320 }, (_, i) => [
  Math.acos(1 - (2 * (i + 0.5)) / 320),
  i * pi * (3 - Math.sqrt(5)),
]);
const degrees = (a) => fmt((a * 180) / pi) + "°";
const sky = {
  slug: "starflight",
  short: "Near light speed",
  field: "Relativity",
  kind: "Tested result",
  title: "Where do the stars go near light speed?",
  hook: "Fly towards the centre of the sky map. The same stars appear in both circles. Turn up your speed and watch a star that started beside you move into the view ahead.",
  tags: "Einstein special relativity aberration starlight velocity light speed spaceship Doppler blueshift redshift headlight",
  controls: [
    ["Travel speed", 0, 99.9, 0.1, 60, (x) => fmt(x) + "% of light speed"],
    ["Gold star at rest", 0, 180, 1, 90, (x) => x + "° from ahead"],
  ],
  sweep: [0, 0, 99.9, 110, "Accelerate"],
  preset: ["Fly at 80% of light speed", 80, 90],
  examples: [
    ["At rest", 0, 90],
    ["Look behind you", 90, 145],
    ["Almost light speed", 99.9, 90],
  ],
  question:
    "A star is exactly beside you at rest. Where does it appear when you fly past at 80% of light speed?",
  answers: ["Ahead of the sideways line", "Still beside you", "Behind you"],
  correct: 0,
  answer:
    "The star appears about 37° from straight ahead. This change in apparent direction is called aberration.",
  related: ["clocks", "gravity-clock", "lens"],
  notes:
    '<p>Each circle maps the entire sky. The centre is straight ahead, the dashed circle is 90° away and the rim represents directly behind. Radial distance is proportional to angle. Dots start roughly uniformly distributed over the sky. This projection stretches the rear sky.</p><p>For speed β in units of light speed and initial source direction θ from ahead, cos θ′ = (cos θ + β)/(1 + β cos θ). The observed frequency divided by the original frequency is γ(1 + β cos θ). The display isolates direction. Colours and sizes are markers. Brightness, spectra, changing distance and travel time are omitted. Compare instantaneous observers passing the same location.</p><p><a href="https://sites.ualberta.ca/~gingrich/textbooks/phys200.pdf#page=150">University of Alberta · stellar aberration example (PDF)</a></p>',
  draw([speed, angle]) {
    const b = speed / 100,
      a = (angle * pi) / 180,
      changed = aberration(a, b);
    let s = "";
    for (const [cx, beta, title] of [
      [131, 0, "At rest"],
      [389, b, "Your view"],
    ]) {
      const position = (angle, az) => {
        const r = (94 * aberration(angle, beta)) / pi;
        return [cx + r * Math.cos(az), 126 + r * Math.sin(az)];
      };
      s +=
        mid(cx, 21, title, ink, 19) +
        dot(cx, 126, 96, grid) +
        dot(cx, 126, 95, "#081729") +
        '<circle cx="' +
        cx +
        '" cy="126" r="47" fill="none" stroke="' +
        mint +
        '" stroke-dasharray="4 4"/>';
      for (const [t, az] of stars) s += dot(...position(t, az), 1.6, ice);
      const [x, y] = position(a, -0.56);
      s +=
        line(cx, 126, x, y, sun, 2) +
        dot(cx, 126, 3, mint) +
        dot(x, y, 8, "#09182d") +
        dot(x, y, 5.5, sun) +
        mid(cx, 249, degrees(aberration(a, beta)) + " from ahead", sun);
    }
    return [
      s,
      "<b>" +
        stars.filter(([t]) => aberration(t, b) < pi / 2).length +
        " of 320 stars appear ahead.</b> The gold marker’s light arrives at " +
        fmt(doppler(a, b), 2) +
        "× its original frequency.",
      "Centre = straight ahead. Inside the dashed ring is the forward half of the sky. The rim is directly behind. The gold marker is an extra star.",
    ];
  },
};
const chirp = {
  slug: "chirp",
  short: "Black hole chirp",
  field: "Astronomy",
  kind: model,
  title: "What does a pair of black holes sound like?",
  hook: "Turn a gravitational wave into a tone. Listen to two light black holes, then make them heavier. Watch how little time they spend in the same frequency range.",
  tags: "Einstein general relativity gravitational waves binary inspiral merger LIGO Virgo frequency chirp mass audio sound Chirp Room GW150914 GW170814 detector listening challenge spectrogram Toronto",
  controls: [
    ["First black hole", 5, 40, 1, 10, (x) => x + " Suns"],
    ["Second black hole", 5, 40, 1, 10, (x) => x + " Suns"],
    ["Time through clip", 0, 100, 1, 75, (x) => x + "%"],
  ],
  drag: {
    control: 2,
    left: 51,
    right: 499,
    prompt: "Drag along the rising curve to inspect the pitch.",
  },
  sweep: [2, 0, 100, 100, "Trace the pitch"],
  preset: ["Two heavy black holes", 30, 30, 75],
  examples: [
    ["Two light ones", 5, 5, 75],
    ["Unequal pair", 8, 32, 75],
  ],
  question:
    "Starting at the same 35 Hz, which equal-mass pair sweeps up in frequency faster in this model?",
  answers: ["5 Suns each", "30 Suns each", "Same rate"],
  correct: 1,
  answer:
    "The larger chirp mass makes the frequency climb faster. The heavier system also reaches our cutoff at a lower frequency.",
  related: ["gravity-clock", "hawking", "galaxy-rotation"],
  notes:
    '<p>A gravitational wave stretches and squeezes space. Here its frequency drives a speaker. The sound is synthesized. The link to Chirp Room below lets you compare with real detector data.</p><p>For a circular binary the leading approximation gives time remaining proportional to M<sub>c</sub><sup>−5/3</sup> f<sup>−8/3</sup>, with chirp mass M<sub>c</sub> = (m₁m₂)<sup>3/5</sup>/(m₁+m₂)<sup>1/5</sup>. We use source-frame masses, start at 35 Hz, and stop at 180 Hz or an approximate non-spinning innermost stable orbit frequency, whichever comes first. The latter uses the test-particle formula as a rough cutoff. The merger and ringdown are omitted.</p><p>Audio plays in model time, with amplitude proportional to f<sup>2/3</sup>, normalized per clip and faded at the edges. The trace button moves at a fixed teaching pace. Small speakers can miss low tones.</p><p><a href="https://dcc.ligo.org/public/0126/P1600161/016/BBHBasicsANDPFullAuth.pdf">LIGO and Virgo · the basic physics of GW150914 (PDF)</a></p>',
  draw([a, b, p]) {
    const { frequency, end, seconds, mass } = inspiral(a, b),
      f = frequency(p / 100),
      X = (t) => 51 + t * 448,
      Y = (v) => 162 - (125 * v) / 180;
    let s =
      txt(12, 20, "Wave frequency (Hz)", ice) +
      txt(502, 20, fmt(seconds, 3) + " s clip", sun, 17, "end");
    for (const v of [0, 60, 120, 180])
      s += line(51, Y(v), 499, Y(v)) + txt(43, Y(v) + 5, v, muted, 15, "end");
    s +=
      path(
        series(320, (i) => [X(i / 320), Y(frequency(i / 320))]),
        mint,
        3.5,
      ) +
      line(X(p / 100), 36, X(p / 100), 162, sun, 1.5, "4 3") +
      dot(X(p / 100), Y(f), 6, sun);
    s +=
      txt(52, 181, "Start", muted, 14) +
      mid(
        276,
        182,
        fmt(f, 1) + " Hz at " + fmt((p * seconds) / 100, 3) + " s",
        sun,
      ) +
      txt(499, 181, "End", muted, 14, "end");
    s +=
      path(
        series(450, (i) => [
          51 + (448 * i) / 450,
          215 - 18 * Math.sin((2 * pi * f * 0.04 * i) / 450),
        ]),
        ice,
        2,
      ) + mid(275, 257, "40 ms of a steady tone at this pitch", muted, 15);
    return [
      s,
      "<b>35 to " +
        fmt(end) +
        " Hz in " +
        fmt(seconds, 3) +
        " seconds.</b> Chirp mass " +
        fmt(mass, 2) +
        " Suns.",
      "The green curve tracks pitch over time. The blue wave previews the selected pitch. The simulated clip stops before merger.",
    ];
  },
};
const basis = (b) => (b ? "×" : "+");
export function photonText(r, on, i) {
  return (
    "Photon " +
    i +
    ". Alice sends " +
    r.sent +
    " in " +
    basis(r.a) +
    ". " +
    (on
      ? "Eve reads " + r.seen + " in " + basis(r.e) + " and resends it. "
      : "") +
    "Bob reads " +
    r.got +
    " in " +
    basis(r.b) +
    ". " +
    (!r.keep
      ? "Different bases. Discard."
      : r.error
        ? "Same basis, different bits. A comparison would catch an error."
        : "Same basis and same bit.")
  );
}
const bb84 = {
  slug: "bb84",
  short: "Quantum keys",
  field: "Quantum computing",
  kind: model,
  title: "Can reading a photon give you away?",
  hook: "Alice sends 16 photons. Bob guesses how to read each one. Switch on Eve and compare the same exchange. Can she leave a trace even when she puts a photon back?",
  tags: "Gilles Brassard Charles Bennett quantum cryptography key distribution BB84 polarization photons Montreal Montréal",
  controls: [
    ["Eve intercepts and resends", 0, 1, 1, 0, (x) => (x ? "On" : "Off")],
    ["Inspect photon", 1, 16, 1, 1, String],
    ["Batch number", 1, 999, 1, 4, String],
  ],
  drag: {
    control: 1,
    left: 119,
    right: 494,
    prompt: "Tap a column to follow one photon.",
  },
  sweep: [1, 1, 16, 15, "Follow the photons"],
  delay: 550,
  preset: ["Switch on Eve · batch 4", 1, 1, 4],
  examples: [
    ["An unlucky comparison", 1, 1, 1],
    ["Same batch without Eve", 0, 1, 1],
  ],
  question:
    "If Eve measures and resends every photon in a random basis, how many of the bits Alice and Bob keep will disagree on average?",
  answers: ["None", "One quarter", "All"],
  correct: 1,
  answer:
    "Eve chooses the wrong basis half the time. In those cases Bob gets a random bit, wrong half the time. A small batch can still show no errors.",
  related: ["polarizers", "teleportation", "error-correction"],
  notes:
    '<p>In Bennett and Brassard’s BB84, + and × stand for two ways to encode a bit in polarization. In +, horizontal and vertical can stand for 0 and 1. In ×, the axes rotate 45°. Measuring in the other basis gives a random result.</p><p>Alice and Bob publicly compare basis choices and discard mismatches. To estimate errors they reveal a sample of the remaining bits and sacrifice that sample. This teaching view shows both strings so you can see every disagreement. Real links can have noise or loss, and require authentication, error correction, privacy amplification and security analysis. An error alone cannot identify a listener.</p><p>The numbered batches use repeatable pseudorandom choices and ideal single photons. Eve always chooses a random basis. Never use these public example bits as a key. <a href="https://arxiv.org/abs/2003.06557">Bennett and Brassard’s original 1984 paper</a>.</p>',
  draw([on, number, deal]) {
    const rows = photons(deal, on),
      { kept, errors } = tally(rows);
    let s =
      txt(10, 22, "Batch " + deal, ink, 18) +
      txt(
        505,
        22,
        on ? "Eve measures every photon" : "No interception",
        on ? sun : mint,
        17,
        "end",
      );
    [
      "Photon",
      "Alice uses",
      "Sends",
      "Eve uses",
      "Bob uses",
      "Reads",
      "Compare",
    ].forEach((t, i) => (s += txt(7, 51 + 27 * i, t, muted, 16)));
    rows.forEach((r, i) => {
      const x = 119 + 25 * i;
      if (i + 1 === number) s += rect(x - 12, 31, 24, 195, grid);
      const vals = [
        i + 1,
        basis(r.a),
        r.sent,
        on ? basis(r.e) : "·",
        basis(r.b),
        r.got,
        r.keep ? (r.error ? "!" : "=") : "–",
      ];
      vals.forEach(
        (v, j) =>
          (s += mid(
            x,
            51 + j * 27,
            v,
            j === 6
              ? r.error
                ? sun
                : r.keep
                  ? mint
                  : muted
              : j === 0
                ? ice
                : ink,
            j === 0 ? 14 : 19,
          )),
      );
    });
    s += mid(
      260,
      255,
      kept + " matching bases  ·  " + errors + " disagreements",
      errors ? sun : mint,
      18,
    );
    return [
      s,
      "<b>" + photonText(rows[number - 1], on, number) + "</b>",
      "The + and × symbols are reading directions (bases). Keep matching bases. = means the bits agree, ! means they differ, and – means discard.",
    ];
  },
};
export const moreExperiments = [tunnel, sky, chirp, galaxyDemo, bb84];
