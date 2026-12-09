import React from 'react';
import {GuideLine,MeasureMark,TargetHighlight} from './visual-explanation.jsx';

export function ActionCue({kind,at=[0,0],to=[100,0],label='',progress=1,color='#f5d38b'}) {
  const p=Math.max(0,Math.min(1,progress));
  const [x,y]=at;
  const end=at.map((v,i)=>v+(to[i]-v)*p);
  if(kind==='arrow') return p>0?<GuideLine from={at} to={end} color={color}/>:null;
  if(kind==='temperature') return <g>
    {p>0&&<GuideLine from={at} to={end} color={color} dashed/>}
    <circle cx={end[0]} cy={end[1]} r={6} fill={color} opacity={p}/>
  </g>;
  if(kind==='measurement') return <g opacity={p}><MeasureMark from={at} to={to} label={label} color={color}/></g>;
  if(kind==='highlight') return <TargetHighlight at={at} strength={p} color={color}/>;
  if(kind==='checkmark') return <path d={`M ${x} ${y} l 12 12 l 24 -30`}
    fill="none" stroke={color} strokeWidth={5} pathLength={1} strokeDasharray="1"
    strokeDashoffset={1-p}/>;
  if(kind==='diagram') return <g opacity={p}>
    <circle cx={at[0]} cy={at[1]} r={14} fill={color}/>
    <GuideLine from={at} to={end} color={color}/>
    <circle cx={to[0]} cy={to[1]} r={14} fill={color}/>
  </g>;
  if(!['label','time','rewind'].includes(kind)) throw new Error('Unknown action cue '+kind);
  if(kind==='time') return <g fill="none" stroke={color} strokeWidth={2}>
    <circle cx={x} cy={y} r={12}/>
    <path d={`M ${x} ${y-7} V ${y} H ${x+6}`} transform={`rotate(${p*360} ${x} ${y})`}/>
    <text x={x+19} y={y+6} fill={color} stroke="none" fontSize={17}>{label}</text>
  </g>;
  if(kind==='rewind') return <g opacity={p} fill={color}>
    <path d={`M ${x} ${y} l 13 -8 v 16 Z M ${x+12} ${y} l 13 -8 v 16 Z`}/>
    <text x={x+33} y={y+6} fontSize={17}>{label}</text>
  </g>;
  return <text x={x} y={y+6*(1-p)} fill={color} opacity={p} fontSize={24}
    fontFamily="Arial">{label}</text>;
}
