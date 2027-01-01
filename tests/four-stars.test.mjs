import assert from "node:assert/strict";
import test from "node:test";
import { models, source } from "../web/four-stars/data.mjs";
import { views, spectrum, seriesFor, atWavelength, readView, exportCsv } from "../web/four-stars/model.mjs";

test("Repeated printed samples stay in the export, while plots use unique wavelengths", () => {
  const rows = exportCsv().trim().split("\r\n").map(row => row.split(","));
  assert.equal(rows.length, 3956);
  let n = 1;
  for (const star of models) {
    for (const [x,y] of star.raw) {
      const row = rows[n++];
      assert.deepEqual(row.slice(6,8), [x, y]);
      assert.equal(row[10], source);
      assert.equal(row.length, 11);
      assert.equal(row[8], (10 ** (+x+7)).toFixed(7));
      assert.equal(row[9], (10 ** (+y-7)).toPrecision(8));
    }
    const pts = spectrum(star);
    assert.ok(pts.length < star.raw.length);
    assert.ok(pts.every(([w, f], i) => f > 0 && (!i || w > pts[i-1][0])));
  }
  assert.equal(n, rows.length);
});

test("Two cool models switch order at the selected sodium and hydrogen wavelengths", () => {
  const [sodium, hydrogen, visible] = views;
  const pair = seriesFor(sodium);
  assert.deepEqual(pair.map(s => s.t), [4000, 4000]);
  assert.equal(10 ** (pair[0].g - pair[1].g), 1000);
  assert.deepEqual(pair.map(s => (100 * atWavelength(s.points, sodium.start)).toFixed(1)), ["44.2", "87.1"]);
  const lines = seriesFor(hydrogen);
  assert.equal(lines.length, 4);
  assert.ok(atWavelength(lines[0].points, hydrogen.start) > atWavelength(lines[1].points, hydrogen.start));
  assert.equal(seriesFor(visible).length, 4);
  for (const view of views) {
    for (const star of seriesFor(view)) {
      for (const end of view.range) assert.ok(atWavelength(star.points, end) > 0);
      assert.equal(Math.max(...star.points.slice(1,-1).map(p => p[1])), 1);
    }
  }
});

test("Another window can use the same model data, with invalid or unsampled windows rejected", () => {
  const trial = {range: [485, 487]};
  assert.equal(seriesFor(trial).length, 4);
  assert.throws(() => seriesFor({...views[0], stars: ["hot"]}), /sampling/);
  assert.throws(() => seriesFor({ range: [0, 100] }), /sampling/);
  for (const raw of [[["oops", "2"]], [["-3","2"],["-4","3"]], [["-4","1"],["-4","2"]]]) {
    assert.throws(() => spectrum({raw}), /wavelength/);
  }
  assert.equal(atWavelength([[10,0],[20,1]],15), .5);
});

test("Shared views keep wavelength within the chosen window", () => {
  assert.deepEqual(readView("#view=hydrogen&nm=656.2593"), {view:views[1], wave:656.259});
  assert.equal(readView("#view=unknown&nm=Infinity").wave, views[0].start);
  assert.equal(readView("#view=visible&nm=3000").wave, views[2].start);
});
