import {getEffect} from '../vfx/catalog.mjs';

const distance = (a, b) => Math.hypot(...a.map((value, index) => value - b[index]));
const intersects = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x &&
  a.y < b.y + b.height && a.y + a.height > b.y;

// This must mirror EffectLayer: world presets are multiplied by worldUnit, screen
// presets by the shorter viewport side; then offset, rotate and scale are applied.
function localBounds(instance, viewport, worldUnit = 240) {
  const sample = instance.sample;
  const unit = instance.space === 'screen' ? Math.min(viewport.width, viewport.height) : worldUnit;
  const origin = instance.at ?? [0, 0];
  const offset = sample.offset ?? [0, 0];
  const scale = sample.scale ?? [1, 1];
  const rotation = sample.rotation ?? 0;
  const cos = Math.cos(rotation), sin = Math.sin(rotation);
  const points = [];
  let pad = 0;
  const add = local => {
    if (!Array.isArray(local) || local.length < 2 || !local.every(Number.isFinite)) return;
    const x = local[0] * scale[0], y = local[1] * scale[1];
    points.push([origin[0] + (offset[0] + x * cos - y * sin) * unit,
      origin[1] + (offset[1] + x * sin + y * cos) * unit]);
  };
  const box = (at, rx, ry) => {
    if (!Array.isArray(at) || !at.every(Number.isFinite)) return;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) add([at[0] + rx * sx, at[1] + ry * sy]);
  };
  for (const stroke of sample.strokes ?? []) {
    add(stroke.from); add(stroke.to);
    if (!Number.isFinite(stroke.width)) continue;
    pad = Math.max(pad, stroke.width / 2);
    if (Array.isArray(stroke.radius)) box(stroke.at, stroke.radius[0], stroke.radius[1]);
    else if (Number.isFinite(stroke.radius)) box(stroke.at, stroke.radius, stroke.radius);
    else add(stroke.at);
  }
  for (const particle of sample.particles ?? []) {
    if (!Number.isFinite(particle.radius)) { add(particle.at); continue; }
    pad = Math.max(pad, particle.radius * unit);
    box(particle.at, particle.radius, particle.radius);
  }
  for (const icon of sample.icons ?? []) {
    if (!Number.isFinite(icon.size)) { add(icon.at); continue; }
    pad = Math.max(pad, icon.size * unit * .2);
    box(icon.at, icon.size, icon.size);
  }
  if (points.length === 0) add([0, 0]);
  const xs = points.map(point => point[0]);
  const ys = points.map(point => point[1]);
  const minX = Math.min(...xs) - pad, minY = Math.min(...ys) - pad;
  return {x: minX, y: minY, width: Math.max(...xs) + pad - minX, height: Math.max(...ys) + pad - minY};
}

// A plan is the resolved instance list plus the events that produced it. The gate
// never trusts an author timestamp: every effect must point at a typed event.
export function checkVfxPlan({events = [], instances = [], frame, fps = 24, energy,
  viewport = {width: 1080, height: 1920}, captions = [], protectedRegions = [], motionIssues = [],
  previousInstances = [], positionTolerance, safeArea, worldUnit = 240}) {
  if (!Number.isFinite(frame) || frame < 0) throw new Error('VFX gate needs a frame');
  if (!Number.isFinite(fps) || fps <= 0) throw new Error('VFX gate needs a positive fps');
  if (!energy?.id || !Number.isFinite(energy.maxEvents)) throw new Error('VFX gate needs a resolved visual energy profile');
  const issues = [];
  const report = (code, id, message) => issues.push({code, id, message});
  const area = safeArea ?? null;
  const outside = (bounds, region) => bounds.x < region.x || bounds.y < region.y ||
    bounds.x + bounds.width > region.x + region.width ||
    bounds.y + bounds.height > region.y + region.height;
  const seen = new Set();
  const eventById = new Map();
  for (const event of events) {
    if (eventById.has(event.id)) report('duplicate-event', event.id, 'Event id is duplicated');
    eventById.set(event.id, event);
    if (!event.type) report('untyped-event', event.id, 'Event needs a semantic type');
    if (!Number.isFinite(event.frame)) report('untimed-event', event.id, 'Event needs a frame');
  }
  if (!Array.isArray(instances)) throw new Error('VFX gate instances must be a list');
  if (instances.length > 32) report('effect-flood', 'plan', 'More than 32 active effects need an explicit exception');
  const active = [];
  for (const instance of instances) {
    const effect = getEffect(instance.effect);
    const sample = instance.sample;
    if (!sample || !Number.isFinite(sample.age) || !Number.isFinite(sample.duration) || !Number.isFinite(sample.t)) {
      report('invalid-sample', instance.id, 'Effect sample is incomplete');
      continue;
    }
    const duplicateKey = `${instance.eventId}:${instance.effect}`;
    if (!instance.allowDuplicate && seen.has(duplicateKey)) {
      report('duplicate-effect', instance.id, 'Same effect is repeated on one event');
    }
    seen.add(duplicateKey);
    const event = eventById.get(instance.eventId);
    if (!event) {
      report('missing-event', instance.id, 'Effect is not linked to a declared event');
    } else {
      if (instance.eventType && instance.eventType !== event.type) {
        report('event-type-mismatch', instance.id, 'Effect event type does not match its event');
      }
      if (Number.isFinite(event.frame) && instance.startFrame < (event.phases?.[instance.phase] ?? event.frame)) {
        report('premature-effect', instance.id, 'Effect starts before its event phase');
      }
      if (Number.isFinite(event.frame) && instance.startFrame > frame + 1e-6) {
        report('unstarted-effect', instance.id, 'Effect has not started at this frame');
      }
      if (Array.isArray(event.at) && Array.isArray(instance.at)) {
        const tolerance = positionTolerance ?? (instance.space === 'screen' ? 2 : .05);
        if (distance(event.at, instance.at) > tolerance) {
          report('wrong-position', instance.id, 'Effect anchor moved away from its event contact');
        }
      }
    }
    if (sample.age < 0 || sample.age > sample.duration + 1 / fps) {
      report('effect-lifetime', instance.id, 'Effect is active outside its sampled lifetime');
    }
    if (sample.done) report('lingering-effect', instance.id, 'Effect is still rendered after it finished');
    if (!effect.styles.includes(energy.id)) {
      report('style-incompatible', instance.id, `Effect is not declared for ${energy.id}`);
    }
    const particles = sample.particles?.length ?? 0;
    const strokes = sample.strokes?.length ?? 0;
    const icons = sample.icons?.length ?? 0;
    if (particles > 48 || strokes > 40 || icons > 4) {
      report('density-budget', instance.id, 'Effect exceeds the particle or stroke budget');
    }
    const draws = instance.visual !== false && !effect.resources.includes('camera');
    if (draws) {
      const bounds = localBounds(instance, viewport, worldUnit);
      if (bounds.x < -viewport.width * .2 || bounds.y < -viewport.height * .2 ||
          bounds.x + bounds.width > viewport.width * 1.2 ||
          bounds.y + bounds.height > viewport.height * 1.2) {
        report('clipping', instance.id, 'Effect is outside the allowed frame margin');
      }
      if (area && outside(bounds, area)) {
        report('safe-area', instance.id, 'Effect leaves the intended safe area');
      }
      for (const caption of captions) {
        if (intersects(bounds, caption) && instance.anchor !== 'behind') {
          report('caption-occlusion', instance.id, 'Effect overlaps an active caption region');
        }
      }
      for (const region of protectedRegions) {
        if (intersects(bounds, region) && !instance.allowContentOverlap) {
          report('content-occlusion', instance.id, 'Effect covers protected action, label or diagram');
        }
      }
    }
    const previous = previousInstances.find(item => item.id === instance.id);
    if (previous?.sample && Number.isFinite(previous.frame) && frame - previous.frame <= 1) {
      const before = previous.sample.opacity ?? 0;
      const after = sample.opacity ?? 0;
      if (before > .18 && after > .18 && Math.abs(before - after) > .7) {
        report('flicker', instance.id, 'Effect opacity oscillates faster than one frame');
      }
    }
    for (const motion of motionIssues) {
      if (!Number.isFinite(motion.frame)) continue;
      const span = sample.duration * fps;
      if (motion.frame >= instance.startFrame - 1 && motion.frame <= instance.startFrame + span + 1) {
        report('vfx-masks-geometry', instance.id,
          `Effect overlaps a motion issue (${motion.code ?? 'unspecified'})`);
      }
    }
    active.push(instance);
    if (previousInstances.length) {
      if (previous?.at && instance.at) {
        const jump = distance(previous.at, instance.at);
        const limit = (instance.space === 'screen' ? 24 : .6) * Math.max(1, frame - (previous.frame ?? frame));
        if (jump > limit) report('vfx-teleport', instance.id, 'Effect anchor jumped without an event');
      }
    }
  }
  return {passed: issues.length === 0, issues, checked: active.length};
}
