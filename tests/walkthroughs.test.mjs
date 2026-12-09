import test from "node:test";
import assert from "node:assert/strict";
import { demos, state } from "../web/model.mjs";
import { walks } from "../web/walkthroughs.mjs";
test("all guided examples have three different, shareable, drawable settings", () => {
  assert.deepEqual(Object.keys(walks).sort(), demos.map((d) => d.slug).sort());
  for (const d of demos) {
    const [intro, ...steps] = walks[d.slug],
      terms = steps.pop();
    assert.ok(intro && terms);
    assert.equal(steps.length, 3);
    const keys = new Set();
    for (const [label, settings, note] of steps) {
      const v = settings || state(d);
      keys.add(v.join());
      assert.ok(label && note);
      assert.deepEqual(state(d, v.join()), v, d.slug);
      assert.doesNotMatch(d.draw(v).join(""), /NaN|Infinity|undefined/);
    }
    assert.equal(keys.size, 3);
  }
});

import { readings } from "../web/readings.mjs";
import { bell } from "../web/model.mjs";
test("each fixed scene has a short reading and a different result to compare", () => {
  assert.equal(demos.length, 28);
  for (const { slug } of demos) {
    assert.equal(new Set(readings[slug]).size, 3, slug);
    assert.ok(
      readings[slug].every((line) => line.length > 0 && line.length < 125),
    );
  }
});
test("Bell examples convert the signed sum to equally likely game wins", () => {
  const wins = walks.bell.slice(1, 4).map(([, [angle]]) => {
    const [a, b, c, d] = bell(angle);
    return Math.round(100 * (0.5 + (a + b + c - d) / 8));
  });
  assert.deepEqual(wins, [75, 85, 50]);
  wins.forEach((n, i) => assert.ok(readings.bell[i].includes(n + " wins")));
});
test("the beginner numbers match the guided clock, climate and screening examples", () => {
  for (const [slug, expected] of Object.entries({
    clocks: ["0.00", "4.00", "8.59"],
    warming: ["0.00", "2.14", "1.39"],
    test: ["15.4%", "81.8%", "94.7%"],
    grover: ["6.3%", "96.1%", "2.0%"],
  })) {
    const d = demos.find((d) => d.slug === slug);
    walks[slug]
      .slice(1, 4)
      .forEach(([, v], i) =>
        assert.ok(d.draw(v || state(d))[1].includes(expected[i]), slug),
      );
  }
  [
    [90, 495],
    [1800, 400],
    [4500, 250],
  ].forEach(([yes, no], i) => {
    const prevalence = (walks.test[i + 1][1] || [1])[0];
    assert.equal(yes, 90 * prevalence);
    assert.equal(no, 5 * (100 - prevalence));
    assert.ok(
      readings.test[i].includes(
        yes.toLocaleString("en-US") +
          " correct alerts and " +
          no +
          " false alarms",
      ),
    );
  });
});

import { checks } from "../web/checkpoints.mjs";
test("each experiment has a picture cue and an explained two-choice question", () => {
  assert.deepEqual(Object.keys(checks).sort(), demos.map((d) => d.slug).sort());
  for (const [cue, q, choices, i, why] of Object.values(checks)) {
    assert.ok(cue.length < 160 && q.endsWith("?") && why.length > 30);
    assert.equal(new Set(choices).size, 2);
    assert.ok(choices[i]);
  }
});
