import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig} from 'remotion';
import {effectCategoryLabels, effects} from '../../runtime/vfx/catalog.mjs';
import {resolveVisualEnergy} from '../../runtime/vfx/energy.mjs';
import {sampleEffect} from '../../runtime/vfx/presets.mjs';
import {recipes} from '../../runtime/vfx/recipes.mjs';
import {EffectLayer} from '../../runtime/vfx/effects.jsx';

const palette = {
  motion: '#f3c969', impact: '#f08a63', emotion: '#ef9fb3', appearance: '#9fd6a5',
  environmental: '#7fd0d6', camera: '#b8a6e8', educational: '#f5e4b9', time: '#c9b18a',
};

function Preview({effect, index, frame, fps, energy, seed, width = 206, height = 74, color}) {
  const phase = ((frame + index * 9) % 72) / 72;
  const age = effect.defaultDuration * (.12 + .76 * phase);
  const sample = sampleEffect(effect.id, {age, fps, energy, seed: seed + index, durationScale: 1});
  const camera = sample.camera;
  const unit = effect.space === 'screen' ? Math.min(width, height) : 64;
  const shake = camera.shake.map(value => value * height);
  const offset = sample.offset ?? [0, 0];
  const scale = sample.scale ?? [1, 1];
  const rotation = (sample.rotation ?? 0) * 180 / Math.PI;
  // Camera presets have no visible layer, so their opacity is 0. Keep the demo
  // subject visible and let the zoom/shake wrapper show what the preset does.
  const draws = sample.strokes.length > 0 || sample.particles.length > 0 || sample.icons.length > 0;
  const bodyOpacity = draws ? sample.opacity : 1;
  return <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
    <rect width={width} height={height} rx={8} fill="#132a32"/>
    <g transform={`translate(${width / 2 + shake[0]} ${height / 2 + shake[1]}) scale(${camera.zoom}) translate(${-width / 2} ${-height / 2})`}>
      <g opacity={bodyOpacity}
        transform={`translate(${width / 2 + offset[0] * unit} ${height / 2 + offset[1] * unit}) rotate(${rotation}) scale(${scale[0]} ${scale[1]})`}>
        <ellipse cx={0} cy={13} rx={30} ry={7} fill="#08191e" opacity={.7}/>
        <ellipse cx={0} cy={0} rx={20} ry={11} fill="#6d9c8d"/>
        <circle cx={-14} cy={-5} r={2.4} fill="#d9efe4"/>
      </g>
      <EffectLayer instances={[{id: effect.id, sample, at: [width / 2, height / 2], space: effect.space}]}
        width={width} height={height} color={color} worldUnit={unit}
        colorIntensity={energy.colorIntensity}/>
    </g>
  </svg>;
}

function Tile({effect, index, frame, fps, energy, seed}) {
  const color = palette[effect.category] ?? '#f5e4b9';
  return <div style={{
    width: 206, borderRadius: 12, overflow: 'hidden', background: '#17323a',
    border: '1px solid #2c4a50', display: 'flex', flexDirection: 'column',
  }}>
    <Preview effect={effect} index={index} frame={frame} fps={fps} energy={energy} seed={seed} color={color}/>
    <div style={{padding: '6px 9px 8px'}}>
      <div style={{fontSize: 13, fontWeight: 700, color: '#eef4e8', lineHeight: 1.1}}>{effect.id}</div>
      <div style={{fontSize: 8, color, textTransform: 'uppercase', letterSpacing: 1.1, marginTop: 2}}>
        {effectCategoryLabels[effect.category]}
      </div>
      <div style={{fontSize: 10, lineHeight: 1.25, color: '#9fb7b2', marginTop: 3, height: 25, overflow: 'hidden'}}>
        {effect.useCases[0]}
      </div>
    </div>
  </div>;
}

function Gallery({profile = 'playful-toon', intensity = 1, seed = 1, category = 'all', query = ''}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const energy = resolveVisualEnergy(profile, {exaggeration: intensity});
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const shown = effects.filter(effect => {
    if (category !== 'all' && effect.category !== category) return false;
    if (words.length === 0) return true;
    const text = [effect.id, effect.description, ...effect.tags, ...effect.useCases].join(' ').toLocaleLowerCase();
    return words.some(word => text.includes(word));
  });
  return <AbsoluteFill style={{background: '#0d1f25', color: '#eef4e8', padding: 34,
    fontFamily: 'Arial, sans-serif'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 14}}>
      <div>
        <div style={{fontSize: 12, letterSpacing: 4, color: '#7fd0d6'}}>LEMO · VISUAL JUICE</div>
        <div style={{fontSize: 30, fontWeight: 700, marginTop: 2}}>Effect Gallery</div>
      </div>
      <div style={{fontSize: 13, color: '#9fb7b2', textAlign: 'right', maxWidth: 430}}>
        {shown.length} / {effects.length} presets<br/>
        profile <b style={{color: '#f5e4b9'}}>{profile}</b> · intensity {intensity.toFixed(2)} · seed {seed}
        <div style={{fontSize: 9, color: '#66807c', marginTop: 5, lineHeight: 1.35}}>
          Đổi props profile / intensity / seed / category / query trong Remotion Studio.
          Catalog JSON: runtime/vfx/catalog.json. Không có video preview trong Git.
        </div>
      </div>
    </div>
    <div style={{display: 'flex', gap: 12, flexWrap: 'wrap', alignContent: 'flex-start'}}>
      {shown.map((effect, index) => <Tile key={effect.id} effect={effect} index={index} frame={frame}
        fps={fps} energy={energy} seed={seed}/>) }
    </div>
  </AbsoluteFill>;
}

function Detail({effectId = 'WaterSplash', profile = 'playful-toon', intensity = 1, seed = 1,
  durationScale = 1, color = '#dff8ec'}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const effect = effects.find(item => item.id === effectId) ?? effects[0];
  const energy = resolveVisualEnergy(profile, {exaggeration: intensity});
  const age = effect.defaultDuration * (.12 + .76 * ((frame % 96) / 96));
  const sample = sampleEffect(effect.id, {age, fps, energy, seed, durationScale});
  const usedBy = recipes.filter(recipe => recipe.components.some(part => part.effect === effect.id));
  return <AbsoluteFill style={{background: '#0d1f25', color: '#eef4e8', padding: 54,
    fontFamily: 'Arial, sans-serif', flexDirection: 'row', gap: 42}}>
    <div style={{flex: 1.1}}>
      <div style={{fontSize: 12, letterSpacing: 4, color: '#7fd0d6'}}>EFFECT DETAIL</div>
      <div style={{fontSize: 48, fontWeight: 700, margin: '4px 0 2px'}}>{effect.id}</div>
      <div style={{fontSize: 14, color: '#9fb7b2', textTransform: 'uppercase', letterSpacing: 2}}>
        {effectCategoryLabels[effect.category]} · {effect.space} · {effect.anchor}
      </div>
      <p style={{fontSize: 20, lineHeight: 1.35, marginTop: 22}}>{effect.description}</p>
      <div style={{fontSize: 13, color: '#9fb7b2', marginTop: 18}}>
        <b style={{color: '#eef4e8'}}>Dùng khi:</b> {effect.useCases.join(' · ')}
      </div>
      <div style={{fontSize: 13, color: '#9fb7b2', marginTop: 10}}>
        <b style={{color: '#eef4e8'}}>Event:</b> {effect.events.join(', ')} · <b style={{color: '#eef4e8'}}>Tags:</b> {effect.tags.join(', ')}
      </div>
      <div style={{fontSize: 13, color: '#9fb7b2', marginTop: 10}}>
        <b style={{color: '#eef4e8'}}>Profile hợp lệ:</b> {effect.styles.join(', ')}
      </div>
      <div style={{fontSize: 13, color: '#9fb7b2', marginTop: 10, display: 'flex', alignItems: 'center', gap: 8}}>
        <span style={{width: 14, height: 14, borderRadius: 4, background: color, border: '1px solid #35545a'}}/>
        duration {effect.defaultDuration}s ×{durationScale} · seed {seed} (default {effect.seed})
        · intensity {intensity.toFixed(2)}
      </div>
      <div style={{fontSize: 13, color: '#9fb7b2', marginTop: 10}}>
        <b style={{color: '#eef4e8'}}>Resources:</b> {effect.resources.length ? effect.resources.join(', ') : 'vector only'}
        · <b style={{color: '#eef4e8'}}>License:</b> {effect.license}
      </div>
      <div style={{fontSize: 13, color: '#9fb7b2', marginTop: 10}}>
        <b style={{color: '#eef4e8'}}>Recipe dùng lại:</b> {usedBy.length ? usedBy.map(recipe => recipe.id).join(', ') : 'chưa có'}
      </div>
      <pre style={{marginTop: 18, padding: 14, background: '#132a32', borderRadius: 8, color: '#bfe3d4',
        fontSize: 12, whiteSpace: 'pre-wrap'}}>{effect.example}</pre>
    </div>
    <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <svg width={520} height={520} viewBox="0 0 520 520">
        <rect width={520} height={520} rx={18} fill="#122a31"/>
        <g transform={`translate(${260 + sample.camera.shake[0] * 500} ${260 + sample.camera.shake[1] * 500}) scale(${sample.camera.zoom}) translate(-260 -260)`}>
          <ellipse cx={260} cy={330} rx={104} ry={22} fill="#08191e" opacity={.65}/>
          <ellipse cx={260} cy={260} rx={64} ry={38} fill="#6d9c8d"/>
          <circle cx={230} cy={245} r={6} fill="#d9efe4"/>
          <EffectLayer instances={[{id: effect.id, sample, at: [260, 260], space: effect.space}]}
            width={520} height={520} color={color} worldUnit={330}/>
        </g>
      </svg>
    </div>
  </AbsoluteFill>;
}

function Root() {
  return <>
    <Composition id="EffectGallery" component={Gallery} width={1440} height={900} fps={24}
      durationInFrames={240}
      defaultProps={{profile: 'playful-toon', intensity: 1, seed: 1, category: 'all', query: ''}}/>
    <Composition id="EffectDetail" component={Detail} width={1280} height={800} fps={24}
      durationInFrames={180}
      defaultProps={{effectId: 'WaterSplash', profile: 'playful-toon', intensity: 1, seed: 1,
        durationScale: 1, color: '#dff8ec'}}/>
  </>;
}

registerRoot(Root);
