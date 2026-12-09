import test from "node:test";
import assert from "node:assert/strict";
import {
  barrier,
  aberration,
  doppler,
  inspiral,
  sound,
  photons,
  tally,
} from "../web/physics.mjs";
import { curves } from "../web/sparc.mjs";
import {
  dwarf,
  fit,
  mismatch,
  prediction,
  selection,
  names,
  galaxyDemo,
} from "../web/galaxies.mjs";
import { state } from "../web/model.mjs";
const near = (a, b, t = 1e-8) => assert.ok(Math.abs(a - b) < t, a + " vs " + b);
test("rectangular transmission is continuous at the top and resonant above it", () => {
  near(barrier(2, 4, 0), 1);
  near(barrier(2, 4, 0.24), 0.11622259, 1e-7);
  assert.ok(barrier(2, 4, 0.48) < 0.01);
  for (const e of [4 - 1e-10, 4 + 1e-10])
    near(barrier(e, 4, 0.4), barrier(4, 4, 0.4));
  near(barrier(5, 4, Math.PI * Math.sqrt(0.03809982116)), 1);
  for (let i = 1; i <= 80; i++) {
    const t = barrier(i / 10, 4, 0.4);
    assert.ok(t > 0 && t <= 1);
  }
});
test("aberration agrees with the Alberta example and inverse boosts", () => {
  const a = Math.PI / 2;
  near((aberration(a, 0.8) * 180) / Math.PI, 36.86989765);
  near(doppler(a, 0.8), 5 / 3);
  for (const x of [0, 0.1, a, 2.8, Math.PI])
    near(aberration(aberration(x, 0.999), -0.999), x);
});
test("binary chirp timing, mass symmetry, endpoint and audio rate", () => {
  const light = inspiral(5, 5),
    heavy = inspiral(30, 30);
  near(light.seconds, 4.2, 0.001);
  near(heavy.seconds, 0.185, 0.001);
  near(inspiral(8, 25).mass, inspiral(25, 8).mass);
  near(heavy.frequency(0), 35);
  near(heavy.frequency(1), heavy.end);
  assert.ok(heavy.frequency(0.9) > heavy.frequency(0.5));
  const wave = sound(30, 30, 44100),
    high = sound(30, 30, 44100, 4);
  assert.equal(wave.length, Math.ceil(heavy.seconds * 44100));
  assert.equal(high.length, wave.length);
  assert.equal(wave[0], 0);
  near(wave.at(-1), 0);
  assert.ok(wave.every((v) => Number.isFinite(v) && Math.abs(v) < 0.17));
  const crossings = (a) => a.filter((x, i) => x > 0 && a[i - 1] <= 0).length;
  assert.ok(crossings(wave) > 5);
  near(crossings(high) / crossings(wave), 4, 0.35);
});
test("BB84 preserves choices across runs, with about a quarter of sifted bits disturbed", () => {
  const clean = photons(4, 0, 50000),
    seen = photons(4, 1, 50000);
  assert.ok(
    clean.every(
      (x, i) =>
        !x.error &&
        x.sent === seen[i].sent &&
        x.a === seen[i].a &&
        x.b === seen[i].b,
    ),
  );
  const { kept, errors } = tally(seen);
  near(kept / seen.length, 0.5, 0.01);
  near(errors / kept, 0.25, 0.01);
  assert.deepEqual(tally(photons(1, 1)), { kept: 10, errors: 0 });
  assert.deepEqual(tally(photons(4, 1)), { kept: 11, errors: 3 });
});
test("every SPARC measurement can be selected and shared, including irregular radii", () => {
  assert.equal(names.length, 175);
  assert.equal(names[dwarf], "DDO154");
  assert.equal(Object.values(curves).flat().length, 3391);
  for (const [i, name] of names.entries()) {
    const rows = curves[name];
    for (const row of rows) {
      const percent = +((100 * row[0]) / rows.at(-1)[0]).toFixed(3);
      const v = [i, 40, 2.4, 1, percent];
      assert.deepEqual(state(galaxyDemo, v.join(",")), v);
      assert.equal(selection(i, percent), row);
    }
    assert.doesNotMatch(
      galaxyDemo.draw([i, 0, 2, 1, 100]).join(""),
      /NaN|undefined|Infinity/,
    );
  }
});
test("DDO 154 measured outer speed, signed gas and the halo grid search", () => {
  const last = selection(dwarf, 100);
  assert.deepEqual(last.slice(0, 3), [5.92, 45.5, 1.3]);
  near(prediction(last, 0, 2, 1)[0], 16.2557, 0.01);
  assert.deepEqual(prediction([1, 0, 0, -10, 0, 0], 0, 2, 1), [null, null]);
  const start = [dwarf, 0, 2, 1, 100],
    best = fit(start);
  assert.deepEqual(best, [dwarf, 48, 2.4, 1, 100]);
  assert.ok(mismatch(...best) < 1 && mismatch(...start) > 20);
});
