import {getEffect} from './catalog.mjs';
import {seededUnit} from './water.mjs';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const unit = value => clamp(value, 0, 1);
const smoothstep = (edge0, edge1, value) => {
  const t = unit((value - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
};
const easeOut = value => 1 - (1 - unit(value)) ** 3;
const easeInOut = value => {
  const t = unit(value);
  return t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
};
const easeOutBack = (value, overshoot = 1.18) => {
  const t = unit(value) - 1;
  return 1 + (overshoot + 1) * t * t * t + overshoot * t * t;
};
const spring = value => {
  const t = unit(value);
  return clamp(1 - Math.exp(-6 * t) * Math.cos(11 * t), 0, 1.35);
};
const fadeTail = (t, start = .58) => 1 - smoothstep(start, 1, t);
const number = (value, fallback) => Number.isFinite(value) ? value : fallback;
const center = () => [0, 0];
const polar = (angle, radius) => [Math.cos(angle) * radius, Math.sin(angle) * radius];
const angleOf = direction => {
  const [x, y] = direction;
  if (!Number.isFinite(x) || !Number.isFinite(y) || Math.hypot(x, y) < 1e-9) return -Math.PI / 2;
  return Math.atan2(y, x);
};
const directionAt = direction => {
  const angle = angleOf(direction);
  return [Math.cos(angle), Math.sin(angle)];
};

function starStrokes(at, size, opacity) {
  return [
    {kind: 'line', from: [at[0] - size, at[1]], to: [at[0] + size, at[1]], width: 2, opacity},
    {kind: 'line', from: [at[0], at[1] - size], to: [at[0], at[1] + size], width: 2, opacity},
    {kind: 'line', from: [at[0] - size * .55, at[1] - size * .55], to: [at[0] + size * .55, at[1] + size * .55], width: 1.5, opacity: opacity * .8},
    {kind: 'line', from: [at[0] + size * .55, at[1] - size * .55], to: [at[0] - size * .55, at[1] + size * .55], width: 1.5, opacity: opacity * .8},
  ];
}

const presets = {
  DropIn({t, intensity, direction, params}) {
    const distance = number(params.distance, .55) * intensity;
    const fall = easeOutBack(t, 1.05);
    const ground = Math.exp(-((t - .92) ** 2) * 120);
    return {
      offset: [0, -distance * (1 - fall)],
      opacity: smoothstep(0, .08, t) * fadeTail(t, .9),
      scale: [1 + ground * .10 * intensity, 1 - ground * .12 * intensity],
      strokes: [{kind: 'ellipse', at: [0, .02], radius: [.13, .025], fill: true,
        opacity: smoothstep(.45, .9, t) * .18 * fadeTail(t, .94)}],
    };
  },
  Stagger({duration, seed, params, index}) {
    const fps = 24;
    const delay = (number(params.delay, 4) + Math.max(0, index) * number(params.step, 3)) / fps;
    const local = (this.age - delay) / duration;
    if (local < 0) return {visible: false, opacity: 0};
    const t = unit(local);
    return {
      opacity: smoothstep(0, .18, t) * fadeTail(t, .85),
      scale: [spring(t), spring(t)],
      offset: [0, -.10 * (1 - easeOut(t))],
    };
  },
  PopIn({t, intensity, params}) {
    const scale = Math.max(0, easeOutBack(t, number(params.overshoot, 1.18)) * clamp(intensity, .2, 1.5));
    return {opacity: smoothstep(0, .16, t) * fadeTail(t, .82), scale: [scale, scale]};
  },
  Bounce({t, intensity, seed, params}) {
    const height = number(params.height, .18) * intensity;
    const cycles = number(params.cycles, 2.5);
    const y = -height * Math.abs(Math.sin(cycles * Math.PI * t)) * (1 - t) ** 2;
    const squash = Math.exp(-((t - .08) ** 2) * 90);
    return {
      offset: [0, y], opacity: fadeTail(t, .75),
      scale: [1 + squash * .09 * intensity, 1 - squash * .10 * intensity],
      strokes: [{kind: 'ellipse', at: [0, .02], radius: [.14, .026], fill: true,
        opacity: (1 - t) * .15}],
    };
  },
  SquashStretch({t, intensity, params}) {
    const s = Math.sin(Math.PI * t) * (1 - t) * .28 * intensity;
    return {scale: [1 + s, 1 - s], opacity: fadeTail(t, .55)};
  },
  SpeedLines({t, intensity, direction, params, seed}) {
    const [dx, dy] = directionAt(direction);
    const perpendicular = [-dy, dx];
    const count = Math.max(0, Math.round(number(params.lines, 7) * clamp(intensity, .2, 1.6)));
    const length = number(params.length, .36) * intensity * (1 - t);
    const strokes = [];
    for (let index = 0; index < count; index++) {
      const offset = (index / Math.max(1, count - 1) - .5) * .34;
      const start = [perpendicular[0] * offset - dx * .05, perpendicular[1] * offset - dy * .05];
      const end = [start[0] - dx * length, start[1] - dy * length];
      strokes.push({kind: 'line', from: start, to: end, width: 1 + 2.2 * (1 - t),
        opacity: (1 - t) * (.35 + .65 * seededUnit(seed, index, 3))});
    }
    return {strokes, opacity: fadeTail(t, .45)};
  },
  MotionTrail({t, intensity, direction, params, seed}) {
    const [dx, dy] = directionAt(direction);
    const length = number(params.length, .42) * intensity;
    const samples = Math.max(1, Math.round(number(params.samples, 3)));
    const ghosts = [];
    for (let index = 0; index < samples; index++) {
      const lag = (index + 1) / samples;
      ghosts.push({kind: 'ellipse', at: [-dx * length * lag, -dy * length * lag],
        radius: [.08 * (1 - lag * .45), .05 * (1 - lag * .4)],
        rotation: angleOf(direction), fill: true,
        opacity: (1 - t) * (1 - lag) * .28 * (.6 + .4 * seededUnit(seed, index))});
    }
    return {strokes: ghosts, opacity: fadeTail(t, .5)};
  },
  Smear({t, intensity, direction, params}) {
    const [dx, dy] = directionAt(direction);
    const stretch = number(params.stretch, .7) * intensity;
    return {
      opacity: (1 - t) * .7,
      strokes: [{kind: 'ellipse', at: [-dx * stretch * .06, -dy * stretch * .06],
        radius: [stretch * .28, .06], rotation: angleOf(direction), fill: true, opacity: 1 - t}],
    };
  },
  ImpactBurst({t, intensity, params, seed}) {
    const rays = Math.max(2, Math.round(number(params.rays, 8)));
    const length = number(params.length, .22) * intensity;
    const strokes = [];
    for (let index = 0; index < rays; index++) {
      const angle = index / rays * Math.PI * 2 + seededUnit(seed, index) * .18;
      const inner = .03 + seededUnit(seed, index, 1) * .03;
      const outer = inner + length * (1 - t) * (.55 + seededUnit(seed, index, 2) * .45);
      strokes.push({kind: 'line', from: polar(angle, inner), to: polar(angle, outer),
        width: 1.4 + 2.8 * (1 - t), opacity: (1 - t) * .85});
    }
    strokes.push({kind: 'ring', at: center(), radius: length * .6 * easeOut(t), width: 2.4 * (1 - t),
      opacity: (1 - t) * .5});
    return {strokes, opacity: fadeTail(t, .5)};
  },
  DustPuff({t, age, intensity, density, params, seed}) {
    const count = Math.max(1, Math.min(40, Math.round(number(params.particles, 9) * density)));
    const spread = number(params.spread, .24) * intensity;
    const rise = number(params.rise, .18) * intensity;
    const particles = [];
    for (let index = 0; index < count; index++) {
      const angle = seededUnit(seed, index) * Math.PI * 2;
      const drift = easeOut(t) * spread * (.35 + seededUnit(seed, index, 1));
      const y = -rise * easeOut(Math.min(1, t * 1.3)) * (.35 + seededUnit(seed, index, 2)) - drift * .18;
      particles.push({at: [polar(angle, drift)[0], y], radius: .018 + .025 * seededUnit(seed, index, 3),
        opacity: (1 - t) * (.35 + .55 * seededUnit(seed, index, 4))});
    }
    return {particles, opacity: fadeTail(t, .35)};
  },
  Shockwave({t, intensity, params}) {
    const radius = number(params.radius, .5) * intensity * easeOut(t);
    const thickness = number(params.thickness, .035) * intensity;
    return {
      opacity: (1 - t) ** 2,
      strokes: [
        {kind: 'ring', at: center(), radius, width: 1 + thickness * 90 * (1 - t), opacity: .85},
        {kind: 'ring', at: center(), radius: radius * .67, width: .8 + thickness * 40 * (1 - t), opacity: .35},
      ],
    };
  },
  WaterSplash({t, age, intensity, density, params, seed}) {
    const count = Math.max(1, Math.min(48, Math.round(number(params.droplets, 18) * density)));
    const speed = number(params.speed, 1.2) * intensity;
    const particles = [];
    for (let index = 0; index < count; index++) {
      const angle = Math.PI * (.18 + .64 * seededUnit(seed, index));
      const launch = speed * (.55 + .9 * seededUnit(seed, index, 1));
      const x = Math.cos(angle) * launch * age * .55;
      const y = -Math.sin(angle) * launch * age + 2.4 * age * age;
      if (y > 0) continue;
      particles.push({at: [x, y], radius: .012 + .016 * seededUnit(seed, index, 2),
        opacity: (1 - t) * .9});
    }
    const crown = [
      {kind: 'ring', at: center(), radius: .04 + .13 * easeOut(t), width: 1.6 * (1 - t), opacity: (1 - t) * .65},
      {kind: 'line', from: [-.10, -.02], to: [-.16, -.20 * (1 - t) - .03], width: 1.4, opacity: (1 - t) * .5},
      {kind: 'line', from: [.10, -.02], to: [.16, -.20 * (1 - t) - .03], width: 1.4, opacity: (1 - t) * .5},
    ];
    return {particles, strokes: crown, opacity: fadeTail(t, .35)};
  },
  WaterRipple({t, intensity, params}) {
    const rings = Math.max(1, Math.round(number(params.rings, 2)));
    const radius = number(params.radius, .7) * intensity;
    const strokes = [];
    for (let index = 0; index < rings; index++) {
      const lag = index * .16;
      const local = unit((t - lag) / (1 - lag));
      if (local <= 0) continue;
      strokes.push({kind: 'ring', at: center(), radius: radius * easeOut(local),
        width: 2.2 * (1 - local), opacity: (1 - local) * (.65 - index * .16)});
    }
    return {strokes};
  },
  BubbleBurst({t, age, intensity, density, params, seed}) {
    const count = Math.max(1, Math.min(30, Math.round(number(params.bubbles, 6) * density)));
    const depth = number(params.depth, .16) * intensity;
    const particles = [];
    for (let index = 0; index < count; index++) {
      const delay = seededUnit(seed, index) * .35;
      const local = unit((age - delay) / Math.max(.01, .9 - delay));
      if (local <= 0) continue;
      const wobble = Math.sin(age * 9 + index * 1.7) * .012 * local;
      particles.push({at: [wobble, -depth * (1 - easeOut(local))],
        radius: .012 + .012 * seededUnit(seed, index, 1), opacity: (1 - local) * .75});
    }
    return {particles, opacity: fadeTail(t, .4)};
  },
  Sparkle({t, intensity, density, params, seed}) {
    const count = Math.max(1, Math.min(20, Math.round(number(params.stars, 7) * density)));
    const radius = number(params.radius, .28) * intensity;
    const strokes = [];
    for (let index = 0; index < count; index++) {
      const angle = seededUnit(seed, index) * Math.PI * 2;
      const distance = radius * (.35 + .65 * seededUnit(seed, index, 1));
      const local = unit((t - seededUnit(seed, index, 2) * .25) / .75);
      const twinkle = Math.sin(Math.PI * local) ** 2;
      if (twinkle <= 0) continue;
      const at = polar(angle, distance);
      strokes.push(...starStrokes(at, .025 + .025 * seededUnit(seed, index, 3), twinkle * .8));
    }
    return {strokes, opacity: fadeTail(t, .6)};
  },
  Exclamation({t, intensity, params}) {
    const scale = Math.max(0, easeOutBack(t, 1.35)) * clamp(intensity, .4, 1.5);
    return {opacity: smoothstep(0, .14, t) * fadeTail(t, .75), scale: [scale, scale],
      icons: [{glyph: 'exclamation', at: [0, -number(params.offset, .22)], size: .12,
        opacity: 1, rotation: 0, progress: 1}]};
  },
  QuestionMark({t, intensity, params}) {
    const scale = Math.max(0, easeOutBack(t, 1.3)) * clamp(intensity, .4, 1.5);
    return {opacity: smoothstep(0, .16, t) * fadeTail(t, .75), scale: [scale, scale],
      icons: [{glyph: 'question', at: [.02, -number(params.offset, .24)], size: .12,
        opacity: 1, rotation: Math.sin(t * Math.PI) * number(params.tilt, .12), progress: 1}]};
  },
  AngerIcon({t, intensity, params}) {
    const scale = Math.max(0, easeOutBack(t, 1.4)) * clamp(intensity, .4, 1.5);
    return {opacity: smoothstep(0, .12, t) * fadeTail(t, .7), scale: [scale, scale],
      icons: [{glyph: 'anger', at: [0, -number(params.offset, .2)], size: .11,
        opacity: 1, rotation: t * .2, progress: 1}]};
  },
  Checkmark({t, intensity, params}) {
    const scale = Math.max(0, spring(t)) * clamp(intensity, .35, 1.5);
    return {opacity: fadeTail(t, .78), scale: [scale, scale],
      icons: [{glyph: 'check', at: [0, -.04], size: number(params.size, .18),
        opacity: 1, rotation: 0, progress: easeOut(t * 1.8)}]};
  },
  CrossMark({t, intensity, params}) {
    const scale = Math.max(0, spring(t)) * clamp(intensity, .35, 1.5);
    return {opacity: fadeTail(t, .72), scale: [scale, scale],
      icons: [{glyph: 'cross', at: [0, -.04], size: number(params.size, .17),
        opacity: 1, rotation: 0, progress: easeOut(t * 2)}]};
  },
  PunchZoom({t, intensity, params}) {
    const punch = Math.sin(Math.PI * Math.min(1, t * 1.5)) * (1 - t * .35);
    return {opacity: 0, visible: false,
      camera: {zoom: 1 + number(params.zoom, .08) * intensity * punch, shake: [0, 0], rotation: 0}};
  },
  CameraShake({t, age, intensity, params, seed, energy}) {
    const amplitude = number(params.amplitude, .012) * intensity * (energy?.shake ?? 1) * (1 - t) ** 2;
    const frequency = number(params.frequency, 17) * Math.PI * 2;
    return {opacity: 0, visible: false,
      camera: {zoom: 1, shake: [
        Math.sin(age * frequency + seed) * amplitude,
        Math.cos(age * frequency * 1.7 + seed * 1.3) * amplitude * .6],
      rotation: Math.sin(age * frequency * .8 + seed * .7) * amplitude * .12}};
  },
  Rewind({t, intensity, params}) {
    const scale = Math.max(0, spring(t)) * clamp(intensity, .4, 1.5);
    return {opacity: fadeTail(t, .8), scale: [scale, scale],
      icons: [{glyph: 'rewind', at: [0, 0], size: number(params.size, .16),
        opacity: 1, rotation: 0, progress: 1}],
      time: {direction: -1, progress: 1 - t}};
  },
  TimePassage({t, age, intensity, params}) {
    const turns = number(params.turns, 1) * intensity;
    const rotation = easeInOut(t) * Math.PI * 2 * turns;
    return {opacity: smoothstep(0, .1, t) * fadeTail(t, .8),
      strokes: [
        {kind: 'ring', at: center(), radius: number(params.size, .16), width: 1.2, opacity: .65},
        {kind: 'line', from: [0, 0], to: polar(rotation - Math.PI / 2, number(params.size, .16) * .8),
          width: 1.8, opacity: .9},
      ],
      time: {direction: 1, progress: t}};
  },
  MeasurePulse({t, intensity, params}) {
    const length = number(params.length, .3) * clamp(intensity, .3, 1.5);
    const progress = easeInOut(t);
    const x = -length / 2 + length * progress;
    return {opacity: fadeTail(t, .75),
      strokes: [
        {kind: 'line', from: [-length / 2, 0], to: [length / 2, 0], width: number(params.width, 2), opacity: .35},
        {kind: 'line', from: [x - length * .08, 0], to: [x + length * .08, 0],
          width: number(params.width, 2) + 2, opacity: .95},
        {kind: 'line', from: [-length / 2, -.02], to: [-length / 2, .02], width: 1.4, opacity: .6},
        {kind: 'line', from: [length / 2, -.02], to: [length / 2, .02], width: 1.4, opacity: .6},
      ]};
  },
  CalloutReveal({t, intensity, params}) {
    const length = number(params.length, .24) * clamp(intensity, .3, 1.5);
    const rise = number(params.labelOffset, .18);
    const progress = easeOut(t * 1.6);
    const end = [length * progress, -rise * progress];
    return {opacity: fadeTail(t, .8),
      strokes: [
        {kind: 'line', from: [0, 0], to: end, width: 1.6, opacity: .9},
        {kind: 'ellipse', at: [0, 0], radius: [.018, .018], fill: true, opacity: .9},
        {kind: 'line', from: end, to: [end[0] + .07, end[1]], width: 1.2, opacity: smoothstep(.5, 1, t) * .8},
      ]};
  },
};

export function sampleEffect(id, options = {}) {
  const definition = getEffect(id);
  const params = {...definition.defaults, ...(options.params ?? {})};
  const fps = number(options.fps, 24);
  if (fps <= 0) throw new Error('Effect sampling needs a positive fps');
  const duration = definition.defaultDuration * clamp(number(options.durationScale, 1), .05, 4);
  let age = options.age;
  if (!Number.isFinite(age)) {
    if (!Number.isFinite(options.frame) || !Number.isFinite(options.startFrame)) age = 0;
    else age = (options.frame - options.startFrame) / fps;
  }
  const t = duration > 0 ? clamp(age / duration, 0, 1) : 0;
  const energy = options.energy ?? {};
  const intensity = clamp(number(options.intensity, params.intensity) * number(energy.exaggeration, 1), 0, 2.2);
  const density = clamp(number(options.density, 1) * number(energy.particleIntensity, 1), 0, 3);
  // Icon presence and line weight are profile dials, not per-preset constants, so the
  // same preset reads calm in natural and loud in comic without a second code path.
  const iconScale = clamp(number(energy.icon, 1), 0, 1.5);
  const graphics = clamp(number(energy.motionGraphics, 1), 0, 1.5);
  const state = {
    visible: age >= 0 && age <= duration,
    done: age > duration,
    opacity: 1, offset: [0, 0], scale: [1, 1], rotation: 0,
    strokes: [], particles: [], icons: [],
    camera: {zoom: 1, shake: [0, 0], rotation: 0},
    time: {direction: 1, progress: t},
  };
  const apply = presets[id];
  if (!apply) throw new Error('No sampler for effect: ' + id);
  const sampled = apply.call({age}, {age, t, duration, intensity, density, seed: number(options.seed, 0),
    direction: options.direction ?? [0, -1], params, index: number(options.index, 0), energy}) ?? {};
  const merged = {...state, ...sampled,
    offset: sampled.offset ?? state.offset,
    scale: sampled.scale ?? state.scale,
    camera: {...state.camera, ...(sampled.camera ?? {})},
    time: {...state.time, ...(sampled.time ?? {})},
    strokes: sampled.strokes ?? [], particles: sampled.particles ?? [], icons: sampled.icons ?? []};
  if (merged.visible === false && sampled.visible === undefined) merged.opacity = 0;
  for (const key of ['opacity', 'rotation']) merged[key] = number(merged[key], 0);
  for (const key of ['offset', 'scale']) merged[key] = merged[key].map(value => number(value, 0));
  merged.camera.shake = merged.camera.shake.map(value => number(value, 0));
  merged.camera.zoom = number(merged.camera.zoom, 1);
  merged.camera.rotation = number(merged.camera.rotation, 0);
  for (const stroke of merged.strokes) {
    if (Number.isFinite(stroke.width)) stroke.width *= graphics;
  }
  for (const icon of merged.icons) {
    if (Number.isFinite(icon.size)) icon.size *= iconScale;
    icon.opacity = clamp(number(icon.opacity, 1) * Math.min(1, iconScale), 0, 1);
  }
  for (const collection of ['strokes', 'particles', 'icons']) {
    for (const item of merged[collection]) {
      for (const key of ['opacity', 'width', 'radius', 'size', 'progress']) {
        if (key in item) item[key] = Array.isArray(item[key]) ? item[key].map(value => number(value, 0)) : number(item[key], 0);
      }
    }
  }
  return {id, category: definition.category, space: definition.space, anchor: definition.anchor,
    age, duration, t, ...merged};
}
