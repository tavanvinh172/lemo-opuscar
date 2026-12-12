import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {ConstructionExample} from './construction.jsx';
import {ExplanationExample} from './graphics.jsx';
import {transferCases} from './scenarios.mjs';

const conversion = (position, row) => [136+position[0]*246, 92+row*110-position[1]*72];
const names = ['Chuyển bể','Vào hang','Chuyển thùng'];

function TransferFilm() {
  const frame = useCurrentFrame() * .5 - 4;
  return <svg xmlns="http://www.w3.org/2000/svg" width={720} height={380} viewBox="0 0 720 380">
    <rect width={720} height={380} fill="#172e36"/>
    {names.map((name,index) => <g key={name} transform={`translate(0 ${index*110})`}>
      <text x={20} y={36} fill="#e5ebdc" fontSize={18}>{name}</text>
      <path d="M102 55v53h86V55" stroke="#8ba7a3" fill="none" strokeWidth={3}/>
      {index===1 ? <path d="M382 91q24-70 119-35l75 37v24H382Z" fill="#5a625b"/> :
        <path d="M356 47v64h185V47" stroke="#8ba7a3" fill="none" strokeWidth={3}/>}
      {index===0&&<path d="M358 92h182" stroke="#84d0d1" strokeWidth={3}/>}
    </g>)}
    {transferCases.map(({transition,contact},index) => {
      const row = Math.max(0,index-1);
      const state = transition.at(frame);
      const [x,y] = conversion(state.position,row);
      const [cx,cy] = conversion(contact.at,row);
      return <g key={transition.id}>
        <circle cx={x} cy={y+(index===1?7:0)} r={index<2?9:12}
          fill={['#f18d64','#e4bc6c','#b3cd84','#9dbab6'][index]}/>
        {frame>=contact.frame&&frame<contact.frame+7&&<circle cx={cx} cy={cy}
          r={8+(frame-contact.frame)*2} fill="none" stroke="#f4f2cc" strokeWidth={2}/>}
      </g>;
    })}
  </svg>;
}

function ConstructionFilm() {
  const frame = useCurrentFrame();
  return <ConstructionExample frame={frame*.75}/>;
}

function ExplanationFilm() {
  const frame = useCurrentFrame();
  return <AbsoluteFill><ExplanationExample progress={Math.min(1,frame/60)}/></AbsoluteFill>;
}

function Root() {
  return <>
    <Composition id="TransferDemo" component={TransferFilm} width={720} height={380} fps={24} durationInFrames={112}/>
    <Composition id="ConstructionDemo" component={ConstructionFilm} width={660} height={290} fps={24} durationInFrames={150}/>
    <Composition id="ExplanationDemo" component={ExplanationFilm} width={720} height={430} fps={24} durationInFrames={96}/>
  </>;
}

registerRoot(Root);
