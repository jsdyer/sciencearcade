// Compare the highest hourly samples in the last day of a three-day window.
// Keep the archived millimetres as integers until formatting the result.
export const day = 24, hiddenAt = 2 * day;
export const metres = n => (n / 1000).toFixed(3) + " m";
export const centimetres = n => (Math.abs(n) / 10).toFixed(1) + " cm";
export const stamp = (start, i) =>
  new Date(Date.parse(start) + i * 3600000).toISOString().slice(0,16).replace("T", " ") + " UTC";

export function checkRounds(rounds) {
  if (!Array.isArray(rounds) || !rounds.length ||
      new Set(rounds.map(r => r.station)).size !== rounds.length) throw Error("Missing or duplicate stations");
  const path = /^archive\/\d{4}-\d{2}\/\d{8}T\d{6}Z-[0-9a-f]{20}\.json\.gz$/;
  for (const r of rounds) {
    if (!/^\d{5}$/.test(r.station) || !r.name || !path.test(r.forecast) || !path.test(r.measured) ||
        r.start !== rounds[0].start || !(Date.parse(r.before) < Date.parse(r.start)) ||
        !(Date.parse(r.after) >= Date.parse(r.start) + (3 * day - 1) * 3600000) ||
        r.mm.length !== 3 * day || !r.mm.every(row => row.length === 2 && row.every(Number.isSafeInteger)) ||
        Math.abs(crest(r.mm,0).level - crest(r.mm,1).level) > 1000)
      throw Error("Incomplete or incompatible tide series");
  }
  return rounds;
}

function crest(rows, col) {
  const level = Math.max(...rows.slice(hiddenAt).map(p => p[col]));
  return {level, hour:rows.findIndex((p, i) => i >= hiddenAt && p[col] === level)};
}

export function clues(round) {
  const masked = round.mm.map(([p,q],i) => [p, i < hiddenAt ? q : null]);
  const predicted = crest(masked, 0);
  const [p, q] = masked[hiddenAt - 1];
  return {masked, predicted, lastGap:q-p};
}

export function result(round, guess) {
  if (!Number.isSafeInteger(guess)) throw Error("Use integer millimetres");
  const measured = crest(round.mm, 1), predicted = crest(round.mm, 0);
  const error = Math.abs(guess - measured.level);
  const baseline = Math.abs(predicted.level - measured.level);
  return {measured, predicted, error, baseline, gain:baseline - error};
}
