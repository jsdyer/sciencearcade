import test from "node:test";
import assert from "node:assert/strict";
import {
  presets,
  phaseCircuit,
  recipe,
  evolve,
  probabilities,
  ghzChance,
  gates,
  program,
  sample,
  parity,
  repairForSyndrome,
  logicalError,
  transfer,
  groverChance,
  bestRound,
} from "../web/quantum.mjs";
import { demos, state } from "../web/model.mjs";
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, a + " vs " + b);
const chance = (v) => probabilities(evolve(v));
test("the same decoding gates distinguish two states with identical measurement odds", () => {
  for (const opposite of [false, true]) {
    const raw = chance(phaseCircuit(opposite, false));
    close(raw[0], 0.5);
    close(raw[7], 0.5);
    close(chance(phaseCircuit(opposite, true))[opposite ? 4 : 0], 1);
  }
});
test("gate order, interference, complex phases, arbitrary control direction and swapping wires", () => {
  close(chance(presets["First qubit"])[4], 0.5);
  close(chance(presets["Entangled pair"])[6], 0.5);
  close(ghzChance(evolve(presets["Three linked"])), 1);
  close(ghzChance(evolve(recipe("H A", "CX A→B", "CX B→C", "Z A"))), 0);
  close(chance(presets["Undo a split"])[0], 1);
  close(chance(presets["Phase trick"])[4], 1);
  close(chance(presets["Search for 11"])[6], 1);
  close(chance(recipe("X C", "CX C→A", "SWAP A↔B"))[3], 1);
  close(chance(recipe("H C", "S C", "S C", "H C"))[1], 1);
  close(evolve(recipe("X A", "T A"))[4][1], Math.SQRT1_2);
  close(evolve(recipe("Y C"))[1][1], 1);
  close(chance(recipe("Y C", "Y C"))[0], 1);
});
test("each allowed gate preserves total probability, and shared steps reproduce intermediate states", () => {
  const d = demos.find((x) => x.slug === "quantum-computer");
  for (let i = 1; i < gates.length; i++) {
    const v = program([...presets["Three linked"].slice(1), i]);
    close(
      chance(v).reduce((a, b) => a + b),
      1,
    );
    assert.deepEqual(state(d, v.join(",")), v);
    v[0] = 1;
    assert.deepEqual(state(d, v.join(",")), v);
    close(chance(v)[4], 0.5);
  }
  assert.equal(state(d, "16,1,0,999999,-1,<x>")[0], 1);
  assert.deepEqual(program([]), state(d, program([]).join(",")));
});
test("shots count repeated final measurements, including zero-probability boundaries", () => {
  const p = chance(presets["Three linked"]);
  assert.equal(sample(p, 100, () => 0.8)[7], 100);
  assert.equal(sample(p, 100, () => 0.2)[0], 100);
  assert.equal(sample(chance(presets["Phase trick"]), 1, () => 0)[4], 1);
});
test("parity corrects every single flip and miscorrects every pair", () => {
  for (let i = 0; i < 8; i++)
    assert.equal(
      i ^ repairForSyndrome[parity(i)],
      [0, 1, 2, 4].includes(i) ? 0 : 7,
    );
  close(logicalError(0.1), 0.028);
  close(logicalError(0.5), 0.5);
  close(logicalError(1), 1);
});
test("teleportation restores arbitrary input after both corrections, no signal without the message", () => {
  for (const t of [0, 35, 90, 150, 180])
    for (const p of [0, 50, 90, 315]) {
      const mean = [0, 0, 0];
      for (let m = 0; m < 4; m++) {
        close(transfer([t, p, m, m]).fidelity, 1);
        transfer([t, p, m, 0]).output.forEach((v, i) => (mean[i] += v / 4));
      }
      mean.forEach((v) => close(v, 0));
    }
  close(transfer([0, 0, 1, 0]).fidelity, 0);
});
test("Grover peaks agree with exact four-item circuit and overshoot for each supported size", () => {
  close(groverChance(4, 1), chance(presets["Search for 11"])[6]);
  close(groverChance(16, 0), 1 / 16);
  for (const n of [4, 8, 16, 32, 64]) {
    const k = bestRound(n);
    for (let j = 0; j < k; j++)
      assert.ok(groverChance(n, j) < groverChance(n, j + 1));
    assert.ok(groverChance(n, k) > groverChance(n, k + 1));
  }
});
