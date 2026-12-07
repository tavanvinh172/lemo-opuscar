export function waterCrossing(samplePoint, start, end, {height = 0, direction = 'down'} = {}) {
  if (direction !== 'down' && direction !== 'up') throw new Error('Unknown surface crossing direction');
  const sign = direction === 'down' ? -1 : 1;
  const side = instant => sign * (samplePoint(instant)[1] - height);
  if (!(side(start) < 0 && side(end) > 0)) throw new Error('Surface crossing must be bracketed');
  let lo = start;
  let hi = end;
  for (let i = 0; i < 32; i++) {
    const middle = (lo + hi) / 2;
    if (side(middle) < 0) lo = middle;
    else hi = middle;
  }
  const time = (lo + hi) / 2;
  const [x, , z] = samplePoint(time);
  return {time, center: [x, height, z], direction};
}
