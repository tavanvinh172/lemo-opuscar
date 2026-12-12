// Camera per shot for "Lớn hơn chiếc bể". Each view is written as the picture we need: the tank
// through the window, the glass at eye level, the yard from above, the pond from inside the water.
import {shotAt, smooth} from './timeline.mjs';

const FOG = {
  yard: {color: '#e6d4ae', near: 9, far: 28},
  room: {color: '#dcc9a6', near: 4.5, far: 16},
  pond: {color: '#e2cda7', near: 8, far: 26},
  underwater: {color: '#2e6256', near: 0.35, far: 4.4},
};

const lerp = (a, b, t) => a.map((value, index) => value + (b[index] - value) * t);

const views = {
  wideYard: {position: [1.0, 1.55, 6.6], target: [1.0, 1.22, 0.2], fov: 36, fog: FOG.yard},
  roomMedium: {position: [-0.42, 1.62, -0.52], target: [1.02, 1.16, -1.52], fov: 40, fog: FOG.room,
    dolly: 0.07},
  glassLow: {position: [0.55, 1.12, -0.92], target: [0.98, 1.17, -1.55], fov: 52, fog: FOG.room},
  eyeMacro: {position: [0.92, 1.25, -1.20], target: [0.86, 1.235, -1.47], fov: 30, fog: FOG.room},
  surfaceLow: {position: [0.55, 1.225, -0.85], target: [0.92, 1.24, -1.48], fov: 40, fog: FOG.room},
  installHigh: {position: [2.95, 2.55, -3.75], target: [1.2, 0.85, -1.3], fov: 52, fog: FOG.room},
  holdingInsert: {position: [2.62, 2.32, -2.65], target: [1.70, .52, -1.44], fov: 58, fog: FOG.room},
  jumpClose: {position: [1.95, 1.36, -0.78], target: [1.12, 1.38, -1.45], fov: 48, fog: FOG.room},
  tankMedium: {position: [2.35, 1.50, -2.65], target: [0.95, 1.12, -1.50], fov: 48, fog: FOG.room},
  windowAxis: {position: [2.3, 1.58, -3.05], target: [0.85, 1.32, -0.05], fov: 46, fog: FOG.room},
  windowOut: {position: [1.0, 1.5, -0.75], target: [1.0, 0.25, 3.0], fov: 68, fog: FOG.yard},
  pondHigh: {position: [0.1, 4.4, 7.2], target: [0.1, 0, 3.2], fov: 54, fog: FOG.pond,
    drift: [0.16, 0, 0.05]},
  pondEdge: {position: [2.45, 0.78, 4.95], target: [-0.35, 0.1, 3.0], fov: 48, fog: FOG.pond},
  pondMacro: {position: [2.95, 1.28, 4.45], target: [1.5, 0.30, 2.8], fov: 42, fog: FOG.pond},
  releaseLow: {position: [0.72, 1.39, 5.56], target: [1.52, 0.25, 3.48], fov: 51, fog: FOG.pond},
  underWide: {position: [-1.3, -0.42, 3.22], target: [1.0, -0.28, 3.3], fov: 90, fog: FOG.underwater,
    underwater: true},
  underMedium: {position: [1.45, -0.5, 2.95], target: [0.88, -0.28, 3.49], fov: 86, fog: FOG.underwater,
    underwater: true},
  pullBack: {position: [1.0, 4.2, 8.0], target: [1.0, 0.55, 1.7], fov: 46, fog: FOG.pond,
    drift: [0, 0.18, 0.42]},
};

export function cameraIdAt(frame) {
  return shotAt(frame).camera;
}

export function cameraAt(frame) {
  const shot = shotAt(frame);
  const view = views[shot.camera];
  if (!view) throw new Error('Unknown camera ' + shot.camera);
  const time = (frame - shot.start) / Math.max(1, shot.end - shot.start);
  let position = view.position, target = view.target;
  if (view.dolly) {
    const amount = view.dolly * smooth(0, 1, time);
    position = lerp(position, target, amount);
  }
  if (view.drift) {
    const amount = smooth(0, 1, time);
    position = position.map((value, index) => value + view.drift[index] * amount);
  }
  return {
    id: shot.camera, shot: shot.id, scene: shot.scene,
    position, target, fov: view.fov, up: [0, 1, 0],
    near: 0.02, far: 60,
    underwater: !!view.underwater,
    fog: view.fog,
  };
}
