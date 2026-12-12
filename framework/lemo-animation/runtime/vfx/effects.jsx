import React from 'react';
import {tintColor} from './tint.mjs';

const point = (value, unit) => [(value?.[0] ?? 0) * unit, (value?.[1] ?? 0) * unit];

export {tintColor};

function Line({stroke, unit, color, intensity}) {
  const from = point(stroke.from, unit);
  const to = point(stroke.to, unit);
  return <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={tintColor(stroke.color ?? color, intensity)}
    strokeWidth={stroke.width ?? 1.5} strokeLinecap="round" opacity={stroke.opacity ?? 1}/>;
}

function Ring({stroke, unit, color, intensity}) {
  const at = point(stroke.at, unit);
  return <circle cx={at[0]} cy={at[1]} r={(stroke.radius ?? 0) * unit} fill="none"
    stroke={tintColor(stroke.color ?? color, intensity)} strokeWidth={stroke.width ?? 1.5} opacity={stroke.opacity ?? 1}/>;
}

function Ellipse({stroke, unit, color, intensity}) {
  const at = point(stroke.at, unit);
  const radius = Array.isArray(stroke.radius) ? stroke.radius : [stroke.radius ?? 0, stroke.radius ?? 0];
  return <ellipse cx={at[0]} cy={at[1]} rx={radius[0] * unit} ry={radius[1] * unit}
    fill={stroke.fill ? tintColor(stroke.color ?? color, intensity) : 'none'}
    stroke={stroke.fill ? 'none' : tintColor(stroke.color ?? color, intensity)}
    strokeWidth={stroke.width ?? 1.2} opacity={stroke.opacity ?? 1}
    transform={`rotate(${(stroke.rotation ?? 0) * 180 / Math.PI} ${at[0]} ${at[1]})`}/>;
}

function Stroke({stroke, unit, color, intensity}) {
  if (stroke.kind === 'line') return <Line stroke={stroke} unit={unit} color={color} intensity={intensity}/>;
  if (stroke.kind === 'ring') return <Ring stroke={stroke} unit={unit} color={color} intensity={intensity}/>;
  if (stroke.kind === 'ellipse') return <Ellipse stroke={stroke} unit={unit} color={color} intensity={intensity}/>;
  return null;
}

function Glyph({glyph, size, progress, color}) {
  const s = size;
  const style = {stroke: color, strokeWidth: Math.max(1, s * .13), fill: 'none', strokeLinecap: 'round'};
  if (glyph === 'exclamation') return <g>
    <line x1={0} y1={-s * .85} x2={0} y2={s * .18} {...style}/>
    <circle cx={0} cy={s * .58} r={s * .13} fill={color} stroke="none"/>
  </g>;
  if (glyph === 'question') return <g>
    <path d={`M ${-s * .38} ${-s * .35} Q ${-s * .38} ${-s * .8} 0 ${-s * .82} Q ${s * .4} ${-s * .8} ${s * .36} ${-s * .38} Q ${s * .3} ${-s * .05} 0 ${s * .04} L 0 ${s * .22}`}
      {...style}/>
    <circle cx={0} cy={s * .62} r={s * .13} fill={color} stroke="none"/>
  </g>;
  if (glyph === 'anger') return <g>
    {[0, 1, 2, 3].map(index => {
      const angle = index * Math.PI / 2 + Math.PI / 4;
      const x = Math.cos(angle) * s * .5, y = Math.sin(angle) * s * .5;
      return <path key={index} d={`M ${x - s * .18} ${y - s * .18} Q ${x} ${y - s * .30} ${x + s * .18} ${y - s * .05} Q ${x + s * .02} ${y + s * .12} ${x - s * .18} ${y - s * .18}`}
        {...style} strokeWidth={Math.max(1, s * .12)}/>;
    })}
  </g>;
  if (glyph === 'check') return <path d={`M ${-s * .7} ${0} L ${-s * .18} ${s * .48} L ${s * .78} ${-s * .55}`}
    {...style} strokeWidth={Math.max(2, s * .16)} pathLength={1} strokeDasharray="1"
    strokeDashoffset={1 - Math.min(1, Math.max(0, progress))}/>;
  if (glyph === 'cross') return <g>
    <line x1={-s * .55} y1={-s * .55} x2={-s * .55 + s * 1.1 * progress} y2={-s * .55 + s * 1.1 * progress}
      {...style} strokeWidth={Math.max(2, s * .15)}/>
    <line x1={s * .55} y1={-s * .55} x2={s * .55 - s * 1.1 * progress} y2={-s * .55 + s * 1.1 * progress}
      {...style} strokeWidth={Math.max(2, s * .15)}/>
  </g>;
  if (glyph === 'rewind') return <g fill={color} stroke="none">
    <path d={`M ${-s * .55} ${-s * .55} L ${-s * .55} ${s * .55} L ${-s * .05} ${0} Z`}/>
    <path d={`M ${-s * .10} ${-s * .55} L ${-s * .10} ${s * .55} L ${s * .40} ${0} Z`}/>
    <rect x={s * .48} y={-s * .55} width={s * .16} height={s * 1.1} rx={s * .06}/>
  </g>;
  return null;
}

function EffectInstance({instance, unit, color, colorIntensity = 1}) {
  const sample = instance.sample;
  if (!sample.visible || sample.opacity <= 0 && sample.strokes.length === 0 &&
      sample.particles.length === 0 && sample.icons.length === 0) return null;
  const at = instance.at ?? [0, 0];
  const offset = sample.offset ?? [0, 0];
  const scale = sample.scale ?? [1, 1];
  const rotation = (sample.rotation ?? 0) * 180 / Math.PI;
  const x = at[0] + offset[0] * unit;
  const y = at[1] + offset[1] * unit;
  const tint = tintColor(color, colorIntensity);
  return <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale[0]} ${scale[1]})`}
    opacity={sample.opacity}>
    {sample.strokes.map((stroke, index) => <Stroke key={`s${index}`} stroke={stroke} unit={unit}
      color={color} intensity={colorIntensity}/>)}
    {sample.particles.map((particle, index) => {
      const p = point(particle.at, unit);
      return <circle key={`p${index}`} cx={p[0]} cy={p[1]} r={(particle.radius ?? .01) * unit}
        fill={tintColor(particle.color ?? color, colorIntensity)} opacity={particle.opacity ?? 1}/>;
    })}
    {sample.icons.map((icon, index) => {
      const p = point(icon.at, unit);
      return <g key={`i${index}`} transform={`translate(${p[0]} ${p[1]}) rotate(${(icon.rotation ?? 0) * 180 / Math.PI})`}
        opacity={icon.opacity ?? 1}>
        <Glyph glyph={icon.glyph} size={(icon.size ?? .1) * unit} progress={icon.progress ?? 1} color={tint}/>
      </g>;
    })}
  </g>;
}

// Caller passes resolved instances from resolveRecipes/sampleEffect. This layer
// never reads the clock, so a still, a seek and a parallel render agree.
export function EffectLayer({instances = [], width = 1080, height = 1920, color = '#f5e4b9',
  worldUnit = 240, colorIntensity = 1}) {
  return <g>
    {instances.map(instance => <EffectInstance key={instance.id} instance={instance}
      unit={instance.space === 'screen' ? Math.min(width, height) : worldUnit} color={color}
      colorIntensity={colorIntensity}/>)}
  </g>;
}

export function EffectStage({instances = [], width = 1080, height = 1920, background = '#172e36',
  color = '#f5e4b9', worldUnit = 240, colorIntensity = 1}) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
    <rect width={width} height={height} fill={background}/>
    <EffectLayer instances={instances} width={width} height={height} color={color}
      worldUnit={worldUnit} colorIntensity={colorIntensity}/>
  </svg>;
}
