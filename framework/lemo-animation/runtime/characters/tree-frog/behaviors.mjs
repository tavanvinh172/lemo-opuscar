import {heldAnchor, heldReaction} from '../../interaction/held-anchor.mjs';
import {pointBetween} from '../../interaction/acting.mjs';
import {eyeCenter, jawHinge, jawLength, jawPoint, headPoint, rest} from './rig.mjs';

// Beat sheet in frames at the behaviour's own 24 fps. A film may sample fractional frames to
// slow the strike down without changing any beat.
export const strikeTiming = Object.freeze({
  anticipate: 42, open: 60, launch: 64, contact: 67, retract: 68, enter: 72, close: 75, recover: 104,
});
export const fps = 24;
export const flyScale = .43;
export const flyGrip = Object.freeze([-.02, .13, .015]);
export const target = Object.freeze([1.17, .27, .04]);

const smooth = (a, b, f) => {
  const u = Math.max(0, Math.min(1, (f - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const bump = (a, peak, b, f) => smooth(a, peak, f) * (1 - smooth(peak, b, f));

export function frogStrike(frame) {
  const t = strikeTiming;
  const open = smooth(t.open, t.launch, frame) * (1 - smooth(t.enter, t.close, frame));
  const brace = smooth(t.anticipate, t.open, frame) * (1 - smooth(t.launch, t.contact, frame));
  const lunge = smooth(t.open, t.contact, frame) * (1 - smooth(t.enter, t.recover, frame));
  const recoil = bump(t.contact, t.contact + 2, t.contact + 11, frame);
  const gulp = bump(t.close, t.close + 6, t.close + 17, frame);
  const settle = bump(t.close + 15, t.close + 23, t.close + 34, frame);
  const swallow = gulp;
  const pulse = bump(t.close + 1, t.close + 6, t.close + 13, frame) + .72 * bump(t.close + 13, t.close + 18, t.close + 26, frame);
  const x = rest[0] + .17 * lunge - .035 * brace - .045 * recoil;
  const y = rest[1] - .125 * brace + .052 * lunge + .018 * recoil - .024 * gulp - .012 * settle;
  const pitch = -.075 * brace - .05 * lunge + .055 * recoil + .03 * gulp;
  const head = .085 * brace - .04 * open + .05 * lunge + .075 * gulp - .035 * settle;
  const angle = -.39 * open;

  const rootLocal = jawPoint([jawHinge[0] + jawLength, jawHinge[1], 0], {angle, head, pitch});
  const root = [rootLocal[0] + x, rootLocal[1] + y, 0];

  const extension = smooth(t.launch, t.contact, frame);
  const retraction = smooth(t.retract, t.enter, frame);
  const start = [root[0] - .16, root[1] + .045, 0];
  const clearLip = smooth(.30, 1, extension);
  const reach = (amount, axis) => amount >= 1 ? target[axis] : pointBetween(start, target, amount)[axis];
  const tip = [reach(extension, 0), reach(clearLip, 1), reach(extension, 2)];
  const inside = [root[0] - .23, root[1] + .11, 0];
  const tongueTip = pointBetween(tip, inside, retraction);

  const pull = heldReaction((frame - t.contact) / fps, {frequency: 5, decay: 2.4});
  const hover = 1 - smooth(t.open, t.contact, frame);
  const approach = smooth(4, 42, frame);
  const flying = [
    target[0] + (1 - approach) * .68 + hover * .017 * Math.sin(frame * .83),
    target[1] + (1 - approach) * (.20 + .09 * Math.sin(frame * .28)) + hover * .025 * Math.sin(frame * 1.21 + 1.1),
    target[2] - (1 - approach) * .37 + hover * .009 * Math.sin(frame * .67),
  ];
  const flyRotation = [0, 2.7 + retraction * .6 + .22 * pull.twist + hover * .05 * Math.sin(frame * .55),
    -.15 + retraction * .6 + .30 * pull.swing + hover * .07 * Math.sin(frame * 1.7)];
  const flyPosition = heldAnchor(frame >= t.contact ? tongueTip : flying, flyGrip, {
    scale: flyScale, rotation: flyRotation,
  });

  const eyeLocal = headPoint(eyeCenter, {head, pitch});
  const eye = [eyeLocal[0] + x, eyeLocal[1] + y];
  const aim = point => {
    const dx = point[0] - eye[0], dy = point[1] - eye[1], d = Math.hypot(dx, dy) || 1;
    return [dx / d, dy / d];
  };
  const watch = 1 - smooth(t.enter - 1, t.close + 4, frame);
  const prey = aim(flyPosition), forward = aim([x + 1.5, y + .42, 0]);
  const gaze = [.031 * (prey[0] * watch + forward[0] * (1 - watch)),
    .031 * (prey[1] * watch + forward[1] * (1 - watch))];

  return {x, y, footX: rest[0] - x, footY: rest[1] - y, angle, brace, lunge, pitch, head, recoil, gulp, settle, swallow,
    throat: 1 + .62 * pulse, eyePress: swallow,
    blink: Math.max(bump(22, 24, 27, frame), bump(108, 110, 113, frame), bump(124, 126, 129, frame)),
    gaze, breath: Math.sin(frame / fps * Math.PI * 2 * .42),
    root, tongueTip, flyPosition, flyRotation,
    showTongue: frame > t.launch && frame < t.enter,
    showFly: frame < t.enter,
    contact: frame >= t.contact && frame < t.enter};
}

// The art profile travels in the pose so a film can select a coat through the public API.
export const treeFrogBehaviors = Object.freeze({
  strike: ({frame, params = {}}) => ({...frogStrike(frame), art: params.look ?? 'moss'}),
  // Presentation pose for a model sheet: the body rests on a flat stand, with no branch offset,
  // no gaze shift, no throat pulse and no tongue.
  stand: ({frame, params = {}}) => ({
    ...frogStrike(frame), x: -.65, y: -.36, footX: 0, footY: 0, gaze: [0, 0], blink: 0, throat: 1,
    eyePress: 0, showTongue: false, showFly: false, art: params.look ?? 'moss',
  }),
});
