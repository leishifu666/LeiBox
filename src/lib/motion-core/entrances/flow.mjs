// Each measured position has one incoming and outgoing velocity. A harmonic
// mean keeps the motion monotone, with zero speed at holds and reversals.
export function flow(rows, format = value => value) {
  const slope = (a, b, k) => (b[k] - a[k]) / (b[0] - a[0]);
  const velocities = rows.map((row, i) => row.map((_, k) => {
    if (!i || i === rows.length - 1) return 0;
    const before = slope(rows[i - 1], row, k), after = slope(row, rows[i + 1], k);
    return before * after > 0 ? 2 * before * after / (before + after) : 0;
  }));
  const keys = [];
  for (let i = 0; i < rows.length - 1; i++) {
    const a = rows[i], b = rows[i + 1], span = b[0] - a[0];
    if (a.length === 2) {
      // Scalar tracks are exact cubic Hermite segments on the compositor.
      const rate = slope(a, b, 1) * 3;
      const start = rate ? velocities[i][1] / rate : 0;
      const end = rate ? 1 - velocities[i + 1][1] / rate : 1;
      keys.push([a[0], format(a[1]), `cubic-bezier(.333333,${start},.666667,${end})`]);
      continue;
    }
    // Position, scale and angles have independent tangents. Bake them once,
    // then let the browser interpolate between samples at display refresh.
    for (let j = 0; j < span; j++) {
      const t = j / span, u = 1 - t;
      const values = [];
      for (let k = 1; k < a.length; k++) {
        const value = a[k] + (b[k] - a[k]) * t*t*(3 - 2*t)
          + span*t*u*(u*velocities[i][k] - t*velocities[i+1][k]);
        values.push(Math.round(value * 100000) / 100000);
      }
      keys.push([a[0] + j, format(...values)]);
    }
  }
  const last = rows.at(-1);
  keys.push([last[0], format(...last.slice(1))]);
  return keys;
}
