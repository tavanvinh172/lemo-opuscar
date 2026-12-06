import React from 'react';
import {AbsoluteFill} from 'remotion';

export function SafeArea({profile,children,style}){
  const {top,right,bottom,left}=profile.safe;
  return <div style={{position:'absolute',top,right,bottom,left,...style}}>{children}</div>;
}

export function FilmTitle({profile,eyebrow,children,style}){
  return <div style={{fontFamily:'Georgia, serif',color:'#fff5d6',textShadow:'0 3px 24px #192f22',...style}}>
    {eyebrow&&<div style={{font:'bold '+profile.typography.label+'px Arial',letterSpacing:4,
      marginBottom:22,color:'#ecdb9c'}}>{eyebrow}</div>}
    <div style={{fontSize:profile.typography.title,lineHeight:.99,letterSpacing:-2,fontWeight:700}}>{children}</div>
  </div>;
}

export function Caption({profile,children,style}){
  return <div style={{position:'absolute',bottom:0,background:'#152d24',border:'0',
    borderRadius:16,padding:'23px 31px',color:'#fff4da',whiteSpace:'pre-line',
    font:'600 '+profile.typography.caption+'px/'+Math.round(profile.typography.caption*1.17)+'px Arial, sans-serif',...style}}>{children}</div>;
}

export function ExplanatoryGraphics({width,height,children}){
  return <AbsoluteFill style={{pointerEvents:'none'}}>
    <svg aria-hidden width={width} height={height} viewBox={'0 0 '+width+' '+height}>{children}</svg>
  </AbsoluteFill>;
}

export function DirectionMark({from,to,color}){
  const angle=Math.atan2(to[1]-from[1],to[0]-from[0]);
  const head=[angle-.47,angle+.47].map(a=>[to[0]-22*Math.cos(a),to[1]-22*Math.sin(a)]);
  return <g>
    <path d={`M ${from.join(' ')} L ${to.join(' ')}`} stroke="#101e17" strokeWidth="12" opacity=".73"/>
    <path d={`M ${from.join(' ')} L ${to.join(' ')} M ${head[0].join(' ')} L ${to.join(' ')} L ${head[1].join(' ')}`}
      fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx={from[0]} cy={from[1]} r="13" fill="#10291d" stroke={color} strokeWidth="5"/>
  </g>;
}
