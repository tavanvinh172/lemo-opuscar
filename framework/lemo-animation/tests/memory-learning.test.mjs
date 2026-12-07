import assert from 'node:assert/strict';
import test from 'node:test';
import {heldAnchor} from '../runtime/interaction/held-anchor.mjs';
import {toWorld} from '../runtime/interaction/landmarks.mjs';

test('held prey landmark stays on the anchor for authored Euler orders', () => {
  const anchor = [2, -3, 1];
  const localGrip = [.2, -.4, .6];
  for (const order of ['XYZ', 'ZYX', 'YZX']) {
    for (let sample = 0; sample < 60; sample++) {
      const scale = .3 + sample / 60;
      const rotation = [.6 - sample / 75, -.4, .85 + sample / 100];
      const position = heldAnchor(anchor, localGrip, {scale, rotation, order});
      const worldGrip = toWorld(localGrip.map(value => value * scale), {position, rotation, order});
      assert.ok(Math.hypot(...worldGrip.map((value, axis) => value - anchor[axis])) < 1e-8,
                `Detached grip for ${order} at sample ${sample}`);
    }
  }
});
