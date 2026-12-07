import {heldAnchor} from '../../interaction/held-anchor.mjs';
import {pointBetween} from '../../interaction/acting.mjs';

export const strikeTiming = {anticipate: 42, open: 60, launch: 64, contact: 67, retract: 68, enter: 72, close: 78, recover: 104};
export const flyScale = .43;
export const flyGrip = [-.02, .13, .015];
export const target = [1.17, .27, .04];
export const jawHinge = [.02, .24, 0];
const smooth = (a, b, f) => {
  const u = Math.max(0, Math.min(1, (f - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

export function frogStrike(frame) {
  const t = strikeTiming;
  const open = smooth(t.open, t.launch, frame) * (1 - smooth(t.enter, t.close, frame));
  const brace = smooth(t.anticipate, t.open, frame) * (1 - smooth(t.launch, t.contact, frame));
  const lunge = smooth(t.open, t.contact, frame) * (1 - smooth(t.enter, t.recover, frame));
  const x = -.94 + .17 * lunge;
  const y = -.36 - .055 * brace + .046 * lunge;
  const angle = -.39 * open;
  const root = [x + jawHinge[0] + .51 * Math.cos(angle), y + jawHinge[1] + .51 * Math.sin(angle), 0];
  const extension = smooth(t.launch, t.contact, frame);
  const retraction = smooth(t.retract, t.enter, frame);
  const tip = pointBetween([root[0] - .16, root[1] + .045, 0], target, extension);
  const clearLip = smooth(.30, 1, extension);
  tip[1] = root[1] + .045 + (target[1] - root[1] - .045) * clearLip;
  const inside = [root[0] - .23, root[1] + .11, 0];
  const tongueTip = pointBetween(tip, inside, retraction);
  const flyRotation = [0, 2.7 + retraction * .6, -.15 + retraction * .6];
  const approach = smooth(4, 42, frame);
  const flying = [
    target[0] + (1 - approach) * .68,
    target[1] + (1 - approach) * (.20 + .09 * Math.sin(frame * .28)),
    target[2] - (1 - approach) * .37,
  ];
  const flyPosition = heldAnchor(frame >= t.contact ? tongueTip : flying, flyGrip, {
    scale: flyScale, rotation: flyRotation,
  });
  return {x, y, footX:-.94-x, footY:-.36-y, angle, brace, lunge, root, tongueTip, flyPosition, flyRotation,
    showTongue: frame > t.launch && frame < t.enter,
    showFly: frame < t.enter,
    contact: frame >= t.contact && frame < t.enter};
}
