import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { detectorAudio, lessonClip } from "../web/recordings.mjs";
import { presets } from "../web/explore.mjs";

test("lesson and explorer share playback, fetch once and recover after failure", async t => {
  const data = JSON.parse(readFileSync(new URL("../web/data/edition.json", import.meta.url)));
  let calls = 0;
  t.mock.method(globalThis, "fetch", async url => {
    assert.ok(url.pathname.endsWith("/data/edition.json"));
    calls++;
    return calls === 1 ? {ok:false} : {ok:true, json:async () => data};
  });
  await assert.rejects(lessonClip("merger", 1, 44100), /Missing/);
  for (const view of ["merger","earlier"]) {
    for (const speed of [0.5,1,2,4]) {
      const expected = detectorAudio(data,{...presets[view],speed},44100);
      assert.deepEqual(await lessonClip(view,speed,44100),expected.samples);
    }
  }
  assert.equal(calls,2);
});
