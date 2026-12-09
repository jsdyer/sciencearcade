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
