// Each trial lasts one rotation of the slower star, using the published
// rounded rates throughout (including scoring and playback).
export function races(records) {
  const stars = records.filter(s => Number.isFinite(s.spin) && s.spin > 0)
    .sort((a, b) => a.spin - b.spin || a.id.localeCompare(b.id))
  const trials = []
  stars.forEach((a, i) => {
    for (const b of stars.slice(i + 1)) {
      const ratio = b.spin / a.spin
      const answer = Math.round(ratio)
      const widest = i === 0 && b === stars.at(-1)
      // Some pairs are nearly tied. Never offer a negative or duplicate count.
      const wrong = widest ? [2, 5] : [answer - 1, answer + 2]
      const pool = new Set([answer, ...wrong.filter(v => v > 0), 1, 3, 6, 12])
      const choices = [...pool].slice(0, 3).sort((x,y) => x-y)
      trials.push({a, b, id: a.id + ',' + b.id, ratio, answer, choices, duration: 1000 / a.spin})
    }
  })
  // Start with the widest gap, then contrast it with the slowest near-tie.
  return trials.sort((x,y) => {
    const top = stars.at(-1).spin / stars[0].spin
    return Number(y.ratio === top) - Number(x.ratio === top)
  })
}

export function position(race, fraction) {
  const t = Math.max(0, Math.min(1, fraction))
  return { ms: t * race.duration, turns: [t, t * race.ratio] }
}

export function readSpin(hash, trials) {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  if (hash && !params.has('spin')) return null
  const index = trials.findIndex(trial => trial.id === params.get('spin'))
  return {index: Math.max(0, index), answer: index >= 0 && params.get('view') === 'answer'}
}
