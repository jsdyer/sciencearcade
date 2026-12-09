// SI constants combined for electron energies in eV and distances in nm.
import { random } from "./drawing.mjs";
const electronFactor = 1 / 0.03809982116; // 2m / hbar^2
export function barrier(energy, height, width) {
  const delta = height - energy,
    k = Math.sqrt(electronFactor * Math.abs(delta));
  // sin(kL)/k and sinh(kL)/k both tend to L at the barrier top.
  const length =
    k === 0
      ? width
      : (delta > 0 ? Math.sinh(k * width) : Math.sin(k * width)) / k;
  return 1 / (1 + (electronFactor * height ** 2 * length ** 2) / (4 * energy));
}
export function aberration(angle, beta) {
  // Half-angle form stays accurate close to the forward direction.
  return (
    2 *
    Math.atan2(
      Math.sqrt(1 - beta) * Math.sin(angle / 2),
      Math.sqrt(1 + beta) * Math.cos(angle / 2),
    )
  );
}
export const doppler = (angle, beta) =>
  (1 + beta * Math.cos(angle)) / Math.sqrt(1 - beta ** 2);

// Leading quadrupole approximation for circular binaries. The high frequency
// cap uses a test particle ISCO estimate to avoid extrapolation through merger.
export function inspiral(a, b) {
  const solar = 4.925490947e-6,
    mass = (a * b) ** (3 / 5) / (a + b) ** (1 / 5);
  const time = (f) =>
    (5 / 256) * (solar * mass) ** (-5 / 3) * (Math.PI * f) ** (-8 / 3);
  const start = 35,
    end = Math.min(180, 1 / (6 ** 1.5 * Math.PI * solar * (a + b)));
  const t0 = time(start),
    t1 = time(end),
    seconds = t0 - t1;
  const frequency = (x) => start * (1 - (x * seconds) / t0) ** (-3 / 8);
  return { mass, start, end, seconds, frequency };
}
export function sound(a, b, rate, pitch = 1) {
  const { seconds, end, frequency } = inspiral(a, b),
    samples = new Float32Array(Math.ceil(seconds * rate));
  let phase = 0;
  for (let i = 0; i < samples.length; i++) {
    const f = frequency(i / samples.length);
    const fade = Math.min(
      1,
      i / (rate * 0.006),
      (samples.length - 1 - i) / (rate * 0.006),
    );
    samples[i] = 0.16 * fade * (f / end) ** (2 / 3) * Math.sin(phase);
    phase += (2 * Math.PI * f * pitch) / rate;
  }
  return samples;
}

// Same random choices for both runs so toggling interception isolates its effect.
// Deliberately predictable for replay. This classroom model cannot generate keys.
export function photons(deal, intercept, count = 16) {
  const rng = random(51593 + deal * 11371),
    bit = () => +(rng() >= 0.5);
  return Array.from({ length: count }, () => {
    const a = bit(),
      sent = bit(),
      b = bit(),
      e = bit(),
      randomE = bit(),
      randomB = bit();
    const seen = e === a ? sent : randomE;
    const got = intercept
      ? b === e
        ? seen
        : randomB
      : b === a
        ? sent
        : randomB;
    return {
      a,
      b,
      e,
      seen,
      sent,
      got,
      keep: a === b,
      error: a === b && sent !== got,
    };
  });
}
export function tally(rows) {
  const kept = rows.filter((r) => r.keep).length,
    errors = rows.filter((r) => r.error).length;
  return { kept, errors };
}
