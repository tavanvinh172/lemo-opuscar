// Monotone cubic Hermite segments. All velocities are units per second.
export function motionCurve(keys) {
  const width = keys[0]?.length;
  if (keys.length < 2 || !(width > 1) || keys.some((key, i) =>
    key.length !== width || !key.every(Number.isFinite) || (i > 0 && key[0] <= keys[i - 1][0]))) {
    throw new Error('A motion curve needs finite, strictly ordered keys of equal width');
  }
  const slopes = keys.slice(1).map((key, i) =>
    key.slice(1).map((value, j) => (value - keys[i][j + 1]) / (key[0] - keys[i][0])));
  const tangents = keys.map((key, i) => key.slice(1).map((_, j) => {
    const left = slopes[i - 1]?.[j] ?? 0;
    const right = slopes[i]?.[j] ?? 0;
    if (left * right <= 0) return 0;
    const previous = key[0] - keys[i - 1][0];
    const next = keys[i + 1][0] - key[0];
    const a = 2 * next + previous;
    const b = next + 2 * previous;
    return (a + b) / (a / left + b / right);
  }));
  return time => {
    let i = 0;
    while (i < keys.length - 2 && time >= keys[i + 1][0]) i++;
    const [start, ...a] = keys[i];
    const [end, ...b] = keys[i + 1];
    const span = end - start;
    const u = Math.min(1, Math.max(0, (time - start) / span));
    const u2 = u * u;
    const blend = u2 * (3 - 2 * u);
    return {
      value: a.map((value, j) => value + (b[j] - value) * blend +
        span * (tangents[i][j] * u * (1 - u) ** 2 + tangents[i + 1][j] * u2 * (u - 1))),
      velocity: a.map((value, j) => (b[j] - value) * 6 * u * (1 - u) / span +
        tangents[i][j] * (3 * u2 - 4 * u + 1) + tangents[i + 1][j] * (3 * u2 - 2 * u)),
    };
  };
}
