import test from "node:test";
import assert from "node:assert/strict";
import {
  demos,
  state,
  depth,
  hits,
  intensity,
  bell,
  light,
  orbit,
  shortest,
  terrain,
} from "../web/model.mjs";
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-8);
test("interference minima fill when distinguishable, replay is nested", () => {
  close(intensity(2.75, 550, 100, 1), 0);
  assert.ok(intensity(2.75, 550, 100, 0) > 0.8);
  assert.deepEqual(hits(550, 100, 1, 100).slice(0, 10), hits(550, 100, 1, 10));
});
test("Bell bound, filters, escape and transit limits", () => {
  const [a, b, c, d] = bell(22.5);
  close(a + b + c - d, 2 * Math.SQRT2);
  close(light(45, 1), 0.125);
  close(light(45, 0), 0);
  assert.equal(orbit(Math.SQRT2).bound, false);
  close(orbit(1).e, 0);
  close(depth(0.1, 0), 0.01);
  close(depth(0.2, 1.2), 0);
  assert.ok(depth(0.2, 1) > 0.01 && depth(0.2, 1) < 0.02);
});
test("weighted detour and malformed links", () => {
  assert.equal(
    shortest(terrain(12), false).cost - shortest(terrain(12), true).cost,
    14,
  );
  assert.deepEqual(state(demos[0], "Infinity,-2,51.5,<img>"), state(demos[0]));
  assert.deepEqual(state(demos[0], "100,0,120,500"), [100, 0, 120, 500]);
});
test("known reference cases", () => {
  for (const [slug, v, t] of [
    ["clocks", [86.6], "5.00"],
    ["gravity-clock", [1.01], "5.97"],
    ["lens", [0, 0.12], "Perfect alignment"],
    ["charge", [10, 100], "0.916"],
    ["warming", [560, 3, 50], "1.90"],
    ["test", [1], "15.4%"],
    ["chaos", [0, 4], "at or below"],
  ])
    assert.ok(
      demos
        .find((x) => x.slug === slug)
        .draw(v)[1]
        .includes(t),
      slug,
    );
});
test("all presets, extremes, links, metadata and a new control", () => {
  assert.deepEqual(
    state({ controls: [["example", 1, 100, 1, 50]] }, "91"),
    [91],
  );
  for (const d of demos) {
    assert.ok(d.answers[d.correct] && d.notes.includes("https://") && d.sweep);
    for (const k of d.related) assert.ok(demos.some((x) => x.slug === k));
    assert.deepEqual(state(d, d.preset.slice(1).join(",")), d.preset.slice(1));
    for (const v of [
      state(d),
      d.preset.slice(1),
      ...[1, 2].map((i) => d.controls.map((c) => c[i])),
    ])
      assert.doesNotMatch(d.draw(v).join(""), /NaN|Infinity|undefined/);
  }
});
import { circleTerms, deal } from "../web/model.mjs";
test("circle dual swaps the separate contributions, including zero winding", () => {
  for (const r of [0.25, 1, 2.35, 4])
    for (const n of [0, 1, 5])
      for (const w of [0, 2, 4]) {
        const [a, b] = circleTerms(r, n, w),
          [x, y] = circleTerms(1 / r, w, n);
        close(a, y);
        close(b, x);
      }
});
test("daily deal is repeatable, unique and accepts added experiments", () => {
  const items = [...demos, { slug: "new" }];
  assert.deepEqual(deal(items, 7), deal(items, 7));
  assert.equal(new Set(deal(items, 7)).size, 5);
  assert.equal(deal(items, 2, 100).length, items.length);
});
import { transmission } from "../web/model.mjs";
test("equal absorbing columns multiply their transmission", () => {
  close(transmission(0, 20), 1);
  close(transmission(300, 50), 0.125);
  close(transmission(133, 65) * transmission(67, 65), transmission(200, 65));
});
