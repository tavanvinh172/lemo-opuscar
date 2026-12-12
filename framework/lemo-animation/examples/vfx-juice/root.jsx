import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {juiceCases} from '../../benchmark/vfx-juice/cases.mjs';
import {resolveVisualEnergy} from '../../runtime/vfx/energy.mjs';
import {resolveRecipes} from '../../runtime/vfx/recipes.mjs';
import {EffectLayer} from '../../runtime/vfx/effects.jsx';

const panel = {width: 520, height: 112};
const scaleX = panel.width / 1080;
const scaleY = panel.height / 1920;

function Subject({at}) {
  const [x, y] = at;
  return <g>
    <ellipse cx={x} cy={y + 14} rx={24} ry={6} fill="#06171c" opacity={.7}/>
    <ellipse cx={x} cy={y} rx={16} ry={9} fill="#8fb7a9"/>
    <circle cx={x + 8} cy={y - 2} r={2.4} fill="#17323a"/>
  </g>;
}

function Panel({definition, side, frame}) {
  const energy = resolveVisualEnergy(definition.energy);
  const local = frame % definition.frames;
  const activeEvents = definition.events.filter(event => event.frame <= local &&
    event.frame + 30 >= local);
  const triggered = definition.events.filter(event => event.frame <= local);
  const anchors = [...new Map((activeEvents.length ? activeEvents
    : triggered.length ? [triggered.at(-1)] : [definition.events[0]])
    .map(event => [`${Math.round(event.at[0])}:${Math.round(event.at[1])}`, event])).values()]
    .map(event => [event.at[0] * scaleX, event.at[1] * scaleY]);
  const resolved = side === 'B'
    ? resolveRecipes(definition.events, {frame: local, fps: 24, energy}) : {instances: [], camera: null};
  const instances = resolved.instances.map(instance => ({
    ...instance, at: [instance.at[0] * scaleX, instance.at[1] * scaleY],
  }));
  const camera = resolved.camera ?? {zoom: 1, shake: [0, 0], rotation: 0};
  const center = [panel.width / 2, panel.height / 2];
  const shake = camera.shake.map(value => value * panel.height);
  return <svg width={panel.width} height={panel.height} viewBox={`0 0 ${panel.width} ${panel.height}`}>
    <rect width={panel.width} height={panel.height} rx={10} fill={side === 'A' ? '#10252c' : '#123039'}/>
    <line x1={0} y1={panel.height - 16} x2={panel.width} y2={panel.height - 16}
      stroke="#35545a" strokeWidth={1} opacity={.6}/>
    <g transform={`translate(${center[0] + shake[0]} ${center[1] + shake[1]}) scale(${camera.zoom}) translate(${-center[0]} ${-center[1]})`}>
      {anchors.map((at, index) => <Subject key={index} at={at}/>)}
      <EffectLayer instances={instances} width={panel.width} height={panel.height}
        color={side === 'A' ? '#66807c' : '#f5e4b9'} worldUnit={70}
        colorIntensity={energy.colorIntensity}/>
    </g>
    <text x={12} y={20} fill={side === 'A' ? '#66807c' : '#7fd0d6'} fontSize={12}
      fontFamily="Arial" letterSpacing={1}>{side} · {side === 'A' ? 'timing only' : definition.energy}</text>
  </svg>;
}

function JuiceCompare() {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{background: '#0d1f25', color: '#eef4e8', padding: 34,
    fontFamily: 'Arial, sans-serif'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 12}}>
      <div>
        <div style={{fontSize: 11, letterSpacing: 4, color: '#7fd0d6'}}>LEMO · VFX A/B</div>
        <div style={{fontSize: 28, fontWeight: 700}}>Same beat, same camera, different juice</div>
      </div>
      <div style={{fontSize: 12, color: '#9fb7b2'}}>B01–B06 · frame {frame % 120}</div>
    </div>
    {juiceCases.map(definition => <div key={definition.id} style={{display: 'flex', gap: 14,
      alignItems: 'center', marginBottom: 8}}>
      <div style={{width: 144, fontSize: 12}}>
        <b>{definition.id}</b><br/><span style={{color: '#9fb7b2', fontSize: 10}}>{definition.title}</span>
      </div>
      <Panel definition={definition} side="A" frame={frame}/>
      <Panel definition={definition} side="B" frame={frame}/>
    </div>)}
  </AbsoluteFill>;
}

function SilentCompare() {
  return <AbsoluteFill style={{background: '#0d1f25', color: '#eef4e8', padding: 34,
    fontFamily: 'Arial, sans-serif'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 12}}>
      <div>
        <div style={{fontSize: 11, letterSpacing: 4, color: '#7fd0d6'}}>LEMO · SILENT STORY A/B</div>
        <div style={{fontSize: 28, fontWeight: 700}}>Each beat at its effect peak</div>
      </div>
      <div style={{fontSize: 12, color: '#9fb7b2', maxWidth: 420, textAlign: 'right'}}>
        Không chữ, không tiếng. So khả năng đọc hành động và contact ở A và B.
      </div>
    </div>
    {juiceCases.map(definition => <div key={definition.id} style={{display: 'flex', gap: 14,
      alignItems: 'center', marginBottom: 8}}>
      <div style={{width: 144, fontSize: 12}}>
        <b>{definition.id}</b><br/><span style={{color: '#9fb7b2', fontSize: 10}}>{definition.title}</span>
      </div>
      <Panel definition={definition} side="A" frame={definition.peak}/>
      <Panel definition={definition} side="B" frame={definition.peak}/>
    </div>)}
  </AbsoluteFill>;
}

function Root() {
  return <>
    <Composition id="JuiceCompare" component={JuiceCompare} width={1280} height={900} fps={24}
      durationInFrames={240}/>
    <Composition id="SilentCompare" component={SilentCompare} width={1280} height={900} fps={24}
      durationInFrames={24}/>
  </>;
}

registerRoot(Root);
