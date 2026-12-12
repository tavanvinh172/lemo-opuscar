import React from 'react';
import {PerspectiveCamera,Vector3} from 'three';
import {DirectionMark,ExplanatoryGraphics,SafeArea} from './graphics.jsx';

export function makeProjection(view,width,height){
  const camera=new PerspectiveCamera(view.fov,width/height,.04,80);
  camera.position.set(...view.position);
  camera.up.set(...(view.up??[0,1,0]));
  camera.lookAt(...view.target);
  camera.updateMatrixWorld();
  return value=>{
    const p=new Vector3(...value).project(camera);
    return [Math.round((p.x+1)*width/2),Math.round((1-p.y)*height/2)];
  };
}

export function TargetHighlight({at,radius=37,color='#f7e6a9',strength=1}){
  const [x,y]=at;
  const arc=.54*radius;
  return <g opacity={strength} fill="none" strokeLinecap="round" stroke={color} strokeWidth={5}>
    {[-1,1].flatMap(sx=>[-1,1].map(sy=><path key={sx+':'+sy}
      d={`M ${x+sx*arc} ${y+sy*radius} H ${x+sx*radius} V ${y+sy*arc}`}/>))}
  </g>;
}

export function GuideLine({from,to,color='#f4db91',dashed=false}){
  if(!dashed)return <DirectionMark from={from} to={to} color={color}/>;
  return <path d={`M ${from.join(' ')} L ${to.join(' ')}`} fill="none" stroke={color} strokeWidth={5}
    strokeDasharray="12 12" strokeLinecap="round"/>;
}

export function SectionPlane({from,to,overlay,color='#aee9db'}){
  return <g>
    {overlay&&<polygon points={overlay.map(point=>point.join(',')).join(' ')} fill={color} opacity={.15}/>}
    <path d={`M ${from.join(' ')} L ${to.join(' ')}`} stroke={color} strokeWidth={4} strokeDasharray="15 11"/>
  </g>;
}

export function MeasureMark({from,to,label,color='#f5e4b9'}){
  const cx=Math.round((from[0]+to[0])/2),cy=Math.round((from[1]+to[1])/2);
  const angle=Math.atan2(to[1]-from[1],to[0]-from[0])+Math.PI/2;
  const x=Math.round(12*Math.cos(angle)),y=Math.round(12*Math.sin(angle));
  return <g stroke={color} strokeWidth={4}>
    <path d={`M ${from.join(' ')} L ${to.join(' ')} M ${from[0]-x} ${from[1]-y} l ${2*x} ${2*y}
      M ${to[0]-x} ${to[1]-y} l ${2*x} ${2*y}`} fill="none"/>
    {label&&<text x={cx+23} y={cy-12} fill={color} stroke="none" fontSize={32} fontFamily="Arial">{label}</text>}
  </g>;
}

export function Magnification({at,radius=92,scale=1.8,children,color='#f4dda2',id='magnification'}){
  return <g>
    <defs><clipPath id={id}><circle cx={at[0]} cy={at[1]} r={radius}/></clipPath></defs>
    <g clipPath={`url(#${id})`}>
      <circle cx={at[0]} cy={at[1]} r={radius} fill="#233e36"/>
      <g transform={`translate(${at[0]} ${at[1]}) scale(${scale})`}>{children}</g>
    </g>
    <circle cx={at[0]} cy={at[1]} r={radius} fill="none" stroke={color} strokeWidth={4}/>
  </g>;
}

export function VisualTag({profile,children,placement='top',tone='normal'}){
  const dark=tone==='warning'?'#55352b':'#173d35';
  return <SafeArea profile={profile}>
    <div style={{position:'absolute',[placement]:0,display:'inline-block',padding:'11px 16px',
      background:dark,color:'#f4e9bf',borderRadius:8,font:'700 '+profile.typography.label+'px/1.1 Arial',letterSpacing:.4}}>
      {children}
    </div>
  </SafeArea>;
}

export function ComparisonPanels({profile,before,after}){
  return <SafeArea profile={profile} style={{display:'flex',alignItems:'end',gap:12}}>
    {[before,after].map(({id,label,content})=><div key={id} style={{flex:1,background:'#17362f',color:'#f2e7bc',
      borderRadius:12,padding:18,font:'600 '+profile.typography.label+'px Arial'}}>
      <div>{label}</div>{content}
    </div>)}
  </SafeArea>;
}

export function BeatStrip({profile,items,active}){
  return <SafeArea profile={profile} style={{display:'flex',gap:12,alignItems:'end'}}>
    {items.map((item,i)=><div key={item} style={{padding:'12px 16px',background:i===active?'#f5e2a4':'#234940',
      color:i===active?'#223e33':'#f2e7bc',borderRadius:8,font:'700 '+profile.typography.label+'px Arial'}}>
      {item}
    </div>)}
  </SafeArea>;
}

export {ExplanatoryGraphics};

// These names expose the educational intent while keeping the existing API.
export {MeasureMark as DimensionLine, TargetHighlight as ObjectHighlight, ComparisonPanels as BeforeAfter};

const bounded = value => Math.min(1, Math.max(0, value));
const pointAt = (from, to, progress) => from.map((value, axis) => value + (to[axis] - value) * progress);

function GraphicLabel({at, color, children, anchor = 'middle', size = 22}) {
  return <text x={at[0]} y={at[1]} fill={color} textAnchor={anchor} fontSize={size}
    fontFamily="Arial, sans-serif">{children}</text>;
}

export function MeasurementScale({from, to, min = 0, max, ticks = 5,
  format = value => Number(value.toFixed(2)).toString(), color = '#f5e4b9'}) {
  if (!Number.isInteger(ticks) || ticks < 2 || !Number.isFinite(max) || max <= min) return null;
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const offset = [-Math.sin(angle), Math.cos(angle)];
  return <g>
    <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={3}/>
    {Array.from({length: ticks}, (_, index) => {
      const progress = index / (ticks - 1);
      const [x, y] = pointAt(from, to, progress);
      return <g key={index}>
        <line x1={x} y1={y} x2={x + offset[0]*10} y2={y + offset[1]*10} stroke={color} strokeWidth={3}/>
        <GraphicLabel at={[x + offset[0]*24, y + offset[1]*24 + 7]} color={color} size={16}
          anchor={Math.abs(offset[0]) < .4 ? 'middle' : offset[0] > 0 ? 'start' : 'end'}>
          {format(min + (max - min)*progress)}
        </GraphicLabel>
      </g>;
    })}
  </g>;
}

export function CapacityComparison({at, width = 200, items, unit, color = '#aee9db'}) {
  if (!items.length || items.some(item => !Number.isFinite(item.value) || item.value < 0)) return null;
  const max = Math.max(...items.map(item => item.value));
  return <g transform={`translate(${at.join(' ')})`}>
    {items.map(({label, value}, index) => <g key={index} transform={`translate(0 ${index*55})`}>
      <GraphicLabel at={[0, 0]} color={color} anchor="start">{label} · {value}{unit ? ' '+unit : ''}</GraphicLabel>
      <rect x={0} y={10} width={width} height={12} rx={6} fill={color} opacity={.15}/>
      <rect x={0} y={10} width={width*value/(max || 1)} height={12} rx={6} fill={color}/>
    </g>)}
  </g>;
}

export function TimePassage({from, to, progress, label, color = '#f5e4b9'}) {
  const [x, y] = pointAt(from, to, bounded(progress));
  return <g>
    <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={color} opacity={.28} strokeWidth={4}/>
    <line x1={from[0]} y1={from[1]} x2={x} y2={y} stroke={color} strokeWidth={4}/>
    <circle cx={x} cy={y} r={6} fill={color}/>
    {label != null && <GraphicLabel at={[x,y-14]} color={color}>{label}</GraphicLabel>}
  </g>;
}

export function FlowArrow({from, to, progress = 1, color = '#aee9db'}) {
  return progress > 0 ? <DirectionMark from={from} to={pointAt(from,to,bounded(progress))} color={color}/> : null;
}

export function OxygenIndicator({at, value, unit = 'mg/L', label = 'O₂', color = '#aee9db'}) {
  const text = Number.isFinite(value) ? `${label} · ${value} ${unit}` : label;
  return <g transform={`translate(${at.join(' ')})`} fill="none" stroke={color} strokeWidth={2}>
    <circle cx={9} cy={-5} r={8}/><circle cx={22} cy={-17} r={4}/>
    <g stroke="none"><GraphicLabel at={[36,0]} color={color} anchor="start">{text}</GraphicLabel></g>
  </g>;
}

export function CrossSection({children, ...props}) {
  return <g><SectionPlane {...props}/>{children}</g>;
}

// Positions are the layout, so the schematic uses the same anchors as the scene.
export function MechanismDiagram({nodes, links, progress = 1, color = '#aee9db'}) {
  const map = new Map(nodes.map(node => [node.id, node]));
  return <g>
    {links.map(({from, to}, index) => {
      const a = map.get(from), b = map.get(to);
      if (!a || !b) throw new Error('Mechanism link needs two known nodes');
      return <FlowArrow key={index} from={a.at} to={b.at}
        progress={bounded(progress*links.length-index)} color={color}/>;
    })}
    {nodes.map(({id, at, label}) => <g key={id}>
      <circle cx={at[0]} cy={at[1]} r={8} fill={color}/>
      {label && <GraphicLabel at={[at[0],at[1]+31]} color={color}>{label}</GraphicLabel>}
    </g>)}
  </g>;
}
