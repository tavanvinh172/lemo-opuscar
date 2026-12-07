import {CatmullRomCurve3, Vector3} from 'three';
import {sampleCharacter} from '../../framework/lemo-animation/runtime/characters/catalog.mjs';
import {BODY_LENGTH, ease, frameAt, section} from '../../framework/lemo-animation/runtime/characters/corn-snake/model.mjs';
import {createBranch} from '../../framework/lemo-animation/runtime/environments/branch.mjs';
import {motionCurve} from '../../framework/lemo-animation/runtime/interaction/motion-curve.mjs';

export const FPS = 24;
export const cuts = [0, 82, 119, 201, 249, 336];
export const tank = {halfWidth: 2.17, halfDepth: 1.02, top: 1.51};
export const branchPoints = [[-1.13, .12, -.30], [-.76, .28, -.27], [-.10, .57, -.22], [.55, .89, -.39], [1.18, 1.18, -.51]];
export const branch = createBranch({points: branchPoints, radius: .096});
export const shedAnchor = new Vector3(-.16, .073, .46);

export const settle = (value) => Math.min(1, Math.max(0, value));
export const path = (points) => {
  const curve = new CatmullRomCurve3(points.map(point => point instanceof Vector3 ? point : new Vector3(...point)));
  curve.arcLengthDivisions = 720;
  return curve;
};
export const sample = (name, route, time, distance, lookProgress = 0) => sampleCharacter('mo', {
  behavior: name, frame: time * FPS, fps: FPS, progress: lookProgress,
  params: {path: route, from: distance, to: distance, intensity: 1},
}).pose;

const groundKeys = [[-1.91, -.28], [-1.63, .05], [-1.15, .37], [-.65, .63], [-.18, .55], [.23, .30], [.65, .29],
  [1.07, .56], [1.50, .65], [1.88, .37]];
const restPath = path(groundKeys.map(([x, z]) => [x, 0, z]));
const travel = motionCurve([[0, BODY_LENGTH + .08], [.55, BODY_LENGTH + .19], [2.3, 3.63], [3.42, 3.90]]);
export const groundPose = (time, inspecting) => {
  const travelTime = Math.min(time, 3.42);
  const [distance] = travel(travelTime).value;
  const amplitude = .047 * Math.sin(Math.PI * settle(travelTime / 3.42)) ** 2;
  const route = amplitude < 1e-8 ? restPath : path(groundKeys.map(([x, z], index) =>
    [x, 0, z + amplitude * Math.sin(x * 5.1 - time * 4.6) * Math.sin(Math.PI * index / (groundKeys.length - 1))]));
  const pose = sample(inspecting ? 'inspect' : 'crawl', route, time, distance,
    inspecting ? settle((time - 3.42) / 1.54) : 0);
  if (inspecting) {
    pose.headLift *= 2.2;
  } else {
    pose.flick = Math.max(0, Math.sin(time * 9 - 3.5)) ** 14 * .69;
  }
  return pose;
};

const branchEntry = [[1.85, 0, .78], [1.22, 0, .75], [.55, 0, .53], [-.15, 0, .61],
  [-.78, 0, .58], [-1.25, 0, .27], [-1.31, .013, -.04]];
const branchPath = path([...branchEntry, ...Array.from({length: 45}, (_, index) => {
  const u = index / 44;
  const {center, side, normal} = branch.at(branch.length * (.045 + .91 * u));
  const angle = 1.40 + u * Math.PI * 4.08;
  const radius = .169 + .012 * Math.sin(u * Math.PI);
  const point = center.addScaledVector(side, radius * Math.sin(angle)).addScaledVector(normal, radius * Math.cos(angle));
  // The model adds a vertical offset based on its local section.
  point.y -= .065;
  return point;
})]);
const climbMotion = motionCurve([[0, 3.12], [.58, 3.38], [2.5, branchPath.getLength() - .32],
  [3.42, branchPath.getLength() - .13]]);

const branchCenters = Array.from({length:161}, (_, i) => branch.curve.getPointAt(i / 160));

function nearestBranch(point) {
  const nearest = new Vector3(), edge = new Vector3(), offset = new Vector3();
  let distance = Infinity;
  for(let i=0;i<branchCenters.length-1;i++) {
    const a = branchCenters[i], b = branchCenters[i+1];
    edge.subVectors(b,a);
    offset.subVectors(point,a);
    const u = settle(offset.dot(edge)/edge.lengthSq());
    const candidate = offset.addScaledVector(edge,-u).lengthSq();
    if(candidate < distance) {
      distance = candidate;
      nearest.copy(a).addScaledVector(edge,u);
    }
  }
  return nearest;
}

export const climbPose = (t) => {
  const distance = climbMotion(t).value[0];
  const pose = sample('crawl', branchPath, t, distance);
  const {length} = pose;
  const carry = .23;
  const centers = Array.from({length:177}, (_, index) => {
    const distanceBehind = index / 176 * (BODY_LENGTH + carry);
    const [width, height] = section(settle(distanceBehind / BODY_LENGTH));
    const point = branchPath.getPointAt((distance - distanceBehind) / length);
    point.y += .013 + height * .72;
    const anchor = nearestBranch(point);
    const normal = point.clone().sub(anchor);
    const radius = normal.length();
    const support = Math.max(width * 1.09, height);
    const reach = branch.radius + support + .015;
    const influence = 1 - ease((radius - .232) / .097);
    const adjustment = reach - radius;
    const onBranch = ease((point.x - branchPoints[0][0] + .02) / .27);
    const correction = Math.max(0, adjustment) + Math.min(0, adjustment) * onBranch;
    point.addScaledVector(normal, correction * influence / Math.max(radius,.00001));
    point.y = Math.max(.013 + height * .72, point.y);
    return point;
  });
  const corrected = path(centers);
  const routedLength = corrected.getLength();
  pose.route = {
    getPointAt(u, point) {
      const behind = (1 - u) * BODY_LENGTH;
      corrected.getPointAt(behind / routedLength, point);
      const [, height] = section(1 - u);
      point.y -= .013 + height * .72;
      return point;
    },
  };
  pose.distance = pose.length = BODY_LENGTH;
  return pose;
};

const spiral = Array.from({length: 34}, (_, i) => {
  const u = i / 33;
  const radius = .58 - .274 * u;
  const angle = 2.86 - 2 * Math.PI * 1.13 * u;
  return [1.03 + radius * Math.cos(angle), 0, .30 + radius * Math.sin(angle)];
});
const coilPath = path([[-1.79, 0, .54], [-.85, 0, .75], [-.36, 0, .48], [.10, 0, .61], ...spiral]);
const coilMotion = motionCurve([[0, coilPath.getLength() - .84], [1.25, coilPath.getLength() - .045], [2, coilPath.getLength() - .045]]);
export const coilPose = (t) => sample('shelter', coilPath, t, coilMotion(t).value[0]);

const beforeShed = [[-1.89, 0, -.03], [-2.02, 0, .36], [-1.84, 0, .75], [-1.58, 0, .64], [-1.36, 0, .36], [-1.06, 0, .45],
  [-.92, 0, .73], [-.62, 0, .57], [-.40, 0, .40]];
const afterShed = [[.13, .018, .55], [.40, 0, .67], [.77, 0, .76], [1.17, 0, .64],
  [1.50, 0, .40], [1.63, .010, .04], [1.45, .02, -.20], [1.17, .008, -.16], [.88, 0, -.05]];
export const shedRoute = path([...beforeShed, [shedAnchor.x, .024, shedAnchor.z], ...afterShed]);
export const peelDistance = Array.from({length: 721}, (_, i) => i / 720)
  .reduce((best, u) => shedRoute.getPointAt(u).distanceTo(shedAnchor) < shedRoute.getPointAt(best).distanceTo(shedAnchor) ? u : best, 0)
  * shedRoute.getLength();
const shedMotion = motionCurve([[0, Math.max(BODY_LENGTH + .015, peelDistance - .047)], [.29, Math.max(BODY_LENGTH + .052, peelDistance + .012)], [2.85, shedRoute.getLength() - .058]]);
const shedPose = (t) => {
  const distance = shedMotion(t).value[0];
  const pose = sample('crawl', shedRoute, t, distance);
  return {pose, peeled: settle((distance - peelDistance) / BODY_LENGTH)};
};
export const shedDrape = path([shedAnchor, [-.34, .064, .60], [-.45, .045, .75], [-.71, .038, .86],
  [-.99, .044, .79], [-1.18, .028, .69], [-1.33, .035, .76], [-1.24, .030, .90], [-1.00, .038, .85],
  [-.91, .039, .69], [-1.04, .029, .57], [-1.23, .023, .59]]);

const sheetPath = path([[-1.38, 0, -.5], [-1.15, 0, -.13], [-.94, 0, .20], [-.49, 0, .41],
  [.05, 0, .23], [.43, 0, -.11], [.83, .035, -.02], [1.18, .087, .22], [1.43, .080, .38], [1.54, .065, .45]]);
const bowlPath = path([[1.63,0,.48],[1.06,0,.64],[.35,0,.50],[-.18,0,.48],[-.65,0,.21],[-.92,.05,-.06],
  [-1.07,.13,-.27],[-1.21,.163,-.40],[-1.30,.158,-.45],[-1.35,.145,-.46]]);
export const waterStill = sample('crawl',bowlPath,0,bowlPath.getLength()-.014);

export const sheetPose = sample('crawl', sheetPath, 0, sheetPath.getLength() - .017);
export const showcasePose = (night) => night ? coilPose(2) : climbPose(2.73);
export const bone = (pose, u) => frameAt(u, pose);
export {BODY_LENGTH, section};

export function previewState(frame) {
  const time = frame / FPS;
  if (frame >= cuts[4]) return {action: 'shed', ...shedPose(time - cuts[4] / FPS)};
  if (frame >= cuts[3]) return {action: 'coil', pose: coilPose(time - cuts[3] / FPS)};
  if (frame >= cuts[2]) return {action: 'climb', pose: climbPose(time - cuts[2] / FPS)};
  const inspecting = frame >= cuts[1];
  return {action: inspecting ? 'inspect' : 'crawl', pose: groundPose(time, inspecting)};
}
