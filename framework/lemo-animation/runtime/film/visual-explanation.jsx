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
