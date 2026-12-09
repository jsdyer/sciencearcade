// Three physical wires, with A the left (most significant) bit in ABC.
// The catalogue order is the stable numeric encoding in shared setup links.
export const limit = 16,
  wires = ["A", "B", "C"];
export const gates = [{ name: "", label: "Empty" }];
for (const name of ["H", "X", "Z", "S", "T", "Y"])
  for (let target = 0; target < 3; target++)
    gates.push({ name, target, label: name + " " + wires[target] });
for (const name of ["CX", "CZ", "SWAP"])
  for (let control = 0; control < 3; control++)
    for (let target = 0; target < 3; target++)
      if (control !== target)
        gates.push({
          name,
          control,
          target,
          label:
            name +
            " " +
            wires[control] +
            (name === "SWAP" ? "↔" : "→") +
            wires[target],
        });
export const code = (label) => gates.findIndex((g) => g.label === label);
export function program(ids, step = ids.length) {
  const valid = ids
    .filter((i) => Number.isInteger(i) && i > 0 && i < gates.length)
    .slice(0, limit);
  return [
    Math.max(0, Math.min(valid.length, Math.trunc(step) || 0)),
    ...valid,
    ...Array(limit - valid.length).fill(0),
  ];
}
export const recipe = (...names) => program(names.map(code));
// Decode either linked state in the same basis. The sign becomes the first bit.
export function phaseCircuit(opposite, decode) {
  return recipe(
    "H A",
    "CX A→B",
    "CX B→C",
    ...(opposite ? ["Z A"] : []),
    ...(decode ? ["CX B→C", "CX A→B", "H A"] : []),
  );
}
export const presets = {
  "First qubit": recipe("H A"),
  "Entangled pair": recipe("H A", "CX A→B"),
  "Three linked": phaseCircuit(false, false),
  "Same counts, opposite phase": phaseCircuit(true, false),
  "Undo a split": recipe("H A", "H A"),
  "Phase trick": recipe("H A", "Z A", "H A"),
  "Search for 11": recipe(
    "H A",
    "H B",
    "CZ A→B",
    "H A",
    "H B",
    "X A",
    "X B",
    "CZ A→B",
    "X A",
    "X B",
    "H A",
    "H B",
  ),
};
export const bits = (i) => i.toString(2).padStart(3, "0");
export const norm = ([r, i]) => r * r + i * i;
export const probabilities = (state) => state.map(norm);
export const ghzChance = (s) =>
  norm([s[0][0] + s[7][0], s[0][1] + s[7][1]]) / 2;
const phase = ([r, i], a) => [
  r * Math.cos(a) - i * Math.sin(a),
  r * Math.sin(a) + i * Math.cos(a),
];
const sum = (a, b, sign) => a.map((v, i) => (v + sign * b[i]) * Math.SQRT1_2);
export function evolve(values) {
  const state = Array.from({ length: 8 }, (_, i) => [+(i === 0), 0]);
  for (const id of values.slice(1, 1 + values[0])) {
    const gate = gates[id];
    if (!gate?.name) continue;
    const { name, target, control } = gate,
      t = 4 >> target,
      c = 4 >> control;
    for (let i = 0; i < 8; i++) {
      if (i & t || (control !== undefined && !(i & c))) continue;
      const j = name === "SWAP" ? i ^ t ^ c : i | t,
        a = state[i],
        b = state[j];
      if (name === "H") {
        state[i] = sum(a, b, 1);
        state[j] = sum(a, b, -1);
      } else if (name === "Y") {
        state[i] = phase(b, -Math.PI / 2);
        state[j] = phase(a, Math.PI / 2);
      } else if (["Z", "CZ", "S", "T"].includes(name))
        state[j] = phase(
          b,
          Math.PI / (name === "S" ? 2 : name === "T" ? 4 : 1),
        );
      else {
        state[i] = b;
        state[j] = a;
      }
    }
  }
  return state;
}
export function sample(p, n, rng = Math.random) {
  const counts = p.map(() => 0);
  for (let i = 0; i < n; i++) {
    let r = rng(),
      last = 0;
    for (let j = 0; j < p.length; j++) {
      if (p[j] <= 1e-28) continue;
      last = j;
      r -= p[j];
      if (r < 0) break;
    }
    counts[last]++;
  }
  return counts;
}
export const recovery = ["None", "Flip C", "Flip B", "Flip A"];
export function parity(mask) {
  const a = mask >> 2,
    b = (mask >> 1) & 1,
    c = mask & 1;
  return 2 * (a ^ b) + (b ^ c);
}
// Menu positions correspond to none, C, B, A. Syndrome bits instead encode
// disagreement on AB then BC, so 10 identifies A and 11 identifies B.
export const correction = [0, 1, 2, 4];
export const repairForSyndrome = [0, 1, 4, 2];
export const logicalError = (p) => 3 * p * p - 2 * p * p * p;
export const groverChance = (n, k) =>
  Math.sin((2 * k + 1) * Math.asin(1 / Math.sqrt(n))) ** 2;
export const bestRound = (n) =>
  Math.round(Math.PI / (4 * Math.asin(1 / Math.sqrt(n))) - 0.5);
// Bell measurement m1 m2 leaves Bob with X^m2 Z^m1 |psi>, up to global phase.
// Bloch coordinates remove global phase. Pauli corrections reverse the signs.
export function transfer([theta, phi, outcome, fix]) {
  const t = (theta * Math.PI) / 180,
    f = (phi * Math.PI) / 180;
  const input = [
    Math.sin(t) * Math.cos(f),
    Math.sin(t) * Math.sin(f),
    Math.cos(t),
  ];
  const bits = outcome ^ fix,
    x = bits & 1 ? -1 : 1,
    z = bits & 2 ? -1 : 1;
  const output = input.map((v, i) => v * [z, x * z, x][i]);
  const fidelity = Math.min(
    1,
    Math.max(0, (1 + input.reduce((sum, v, i) => sum + v * output[i], 0)) / 2),
  );
  return { input, output, fidelity };
}
