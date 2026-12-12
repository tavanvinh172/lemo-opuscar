// Signed clearance is positive on approach, negative after crossing. Sample the posed
// landmark in world space. A footprint rejects crossings of the infinite extension.
export function measureContact({id, entity, samplePoint, signedDistance, contains = () => true,
  from, to, step = 0.25}) {
  if (![from, to, step].every(Number.isFinite) || to <= from || step <= 0 || from + step === from) {
    throw new Error('Contact needs an increasing sample interval and a positive step');
  }
  const sample = frame => {
    const point = samplePoint(frame);
    const gap = signedDistance(point, frame);
    if (point.length !== 3 || !point.every(Number.isFinite) || !Number.isFinite(gap)) {
      throw new Error('Contact needs finite world geometry');
    }
    return {point, gap};
  };
  let left = from;
  let before = sample(left);
  for (let right = Math.min(to, left + step); ; right = Math.min(to, left + step)) {
    const after = sample(right);
    if (before.gap > 0 && after.gap <= 0) {
      let lo = left;
      let hi = right;
      for (let index = 0; index < 28; index++) {
        const middle = (lo + hi) / 2;
        if (sample(middle).gap > 0) lo = middle;
        else hi = middle;
      }
      const frame = hi;
      const {point, gap} = sample(frame);
      if (contains(point, frame)) {
        return {id, entity, frame, at: point, gap, bracket: [left, right],
          clearance: [before.gap, after.gap]};
      }
    }
    if (right === to) return null;
    left = right;
    before = after;
  }
}
