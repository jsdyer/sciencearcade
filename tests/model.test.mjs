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

import { readFileSync } from "node:fs";
import { changed, hawkingK, backgroundK } from "../web/model.mjs";
import { challenges } from "../web/challenges.mjs";

test("Hawking temperature varies inversely with mass and crosses today's microwave sky", () => {
  close(hawkingK(0) * 1e8, 6.17);
  close(hawkingK(-9), 61.7);
  close(hawkingK(Math.log10(6.17e-8 / backgroundK)), backgroundK);
  assert.ok(hawkingK(-7.43) < backgroundK);
  assert.ok(hawkingK(-8) > backgroundK);
});
test("two-flavour oscillations conserve the two shares and depend on distance over energy", () => {
  close(changed(0, 1, 45), 0);
  close(changed(496, 1, 0), 0);
  const peak = Math.PI / 2 / (1.267 * 0.0025);
  close(changed(peak, 1, 45), 1);
  close(changed(peak, 1, 15), 0.25);
  close(changed(2 * peak, 1, 45), 0);
  close(changed(2 * peak, 2, 45), 1);
  for (let i = 0; i <= 1000; i += 7)
    assert.ok(changed(i, 0.5, 45) >= 0 && changed(i, 0.5, 45) <= 1);
});
test("all challenges start open, accept a playable solution and allow valid presets", () => {
  for (const d of demos) {
    const c = challenges[d.slug];
    assert.ok(c?.hint && c.prompt, d.slug);
    assert.equal(c.measure(state(d)).won, false, d.slug);
    assert.equal(c.measure(c.example).won, true, d.slug);
    for (const v of [c.example, ...(d.examples || []).map((x) => x.slice(1))]) {
      assert.deepEqual(state(d, v.join(",")), v, d.slug);
      assert.doesNotMatch(
        d.draw(v).join("") + c.measure(v).reading,
        /NaN|Infinity|undefined/,
      );
    }
  }
  assert.equal(challenges.chaos.measure([0, 4]).won, false);
  assert.equal(challenges["string-duality"].measure([1, 0, 0]).won, false);
});
test("Canadian setups survive a share link and reproduce the MOST size comparison", () => {
  const stories = JSON.parse(
    readFileSync(new URL("../web/canada.json", import.meta.url)),
  );
  for (const [slug, row] of Object.entries(stories)) {
    const d = demos.find((x) => x.slug === slug);
    assert.ok(d && row.sources.length);
    if (row.setup)
      assert.deepEqual(state(d, row.setup[1].join(",")), row.setup[1]);
  }
  const [p, b, x] = stories.transit.setup[1];
  close(depth(p / 100, Math.hypot(b, x)) * 1e6, 380.25);
});
import { axisValue } from "../web/model.mjs";
test("plot gestures clamp, snap and always land on the same steps as the sliders", () => {
  for (const d of demos.filter((d) => d.drag)) {
    const { left, right, control } = d.drag;
    assert.equal(axisValue(d, left - 200), d.controls[control][1]);
    assert.equal(axisValue(d, right + 200), d.controls[control][2]);
    for (let x = 0; x < 520; x += 3) {
      const values = state(d);
      values[control] = axisValue(d, x);
      assert.deepEqual(state(d, values.join(",")), values);
    }
  }
  assert.equal(
    axisValue(
      demos.find((d) => d.slug === "lens"),
      130,
    ),
    0,
  );
});
