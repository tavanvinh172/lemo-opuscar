import React from 'react';
import {construction} from './scenarios.mjs';

const toolShapes = {
  stake: 'M0 0V-56m-12 4h24',
  spade: 'M0 0L28-55M0 0l-13-1 13-20 11 7z',
  barrow: 'M0 0a8 8 0 1 0 16 0 8 8 0 1 0-16 0M-34-35h64l-14 24h-32zm-28-4 28 4',
  'gravel chute': 'M0 0l-31-52h14L14 0M2 5l4 6m-8-2 2 5',
  roller: 'M0 0a12 12 0 1 0 24 0H0m24-7 18-33',
  hoist: 'M0 0v-52h52v54m-37-21v-31',
  switch: 'M0 0h18v-16H0zM11-9l22-21',
};

// A side view of a small basin. The tip moves with the same data that unlocks each change.
export function ConstructionExample({frame}) {
  const steps = construction.at(frame);
  const progress = kind => steps[kind].progress;
  const dig = progress('excavation'), removal = progress('material-removal');
  const gravel = progress('material-placement'), liner = progress('layer-installation');
  const fill = progress('filling'), install = progress('equipment-installation');
  const active = progress('activation'), reveal = progress('reveal');
  const tool = Object.values(steps).find(step => step.tool)?.tool;
  const tip = tool && [182+tool.tip[0]*34, 132-tool.tip[1]*116];
  const bottom = 132 + 110*dig;
  const streamEnd = steps.filling.contact ? bottom-14-93*fill : tip?.[1];
  return <svg xmlns="http://www.w3.org/2000/svg" width={660} height={290} viewBox="0 0 660 290">
    <rect width={660} height={290} fill="#dfeddf"/>
    <path d={`M0 132H181L213 ${bottom}H414L444 132H660V290H0Z`} fill="#855b45"/>
    <path d="M181 129H444" stroke="#d78037" strokeWidth={5} strokeDasharray="9 6"
      opacity={progress('marking')*(1-dig)}/>
    <path d={`M457 132L487 ${132-35*dig*(1-removal)}L525 132Z`} fill="#5c4839"/>
    <rect x={213} y={bottom-14*gravel} width={201} height={14*gravel} fill="#a9a692"/>
    <path d={`M181 132L213 ${bottom-14}H414L444 132`} stroke="#374e4f"
      strokeWidth={5} fill="none" opacity={liner}/>
    <path d={`M${213-28*fill} ${bottom-14-93*fill}H${414+28*fill}L414 ${bottom-14}H213Z`}
      fill="#70a9b3" opacity={fill>0?.86:0}/>
    <rect x={441} y={102-48*(1-install)} width={46} height={30} rx={5}
      fill="#415f60" opacity={install}/>
    {Array.from({length:4},(_,index) => <circle key={index} cx={405-index*8}
      cy={210-((frame+index*7)%24)*2.8} r={6-index} fill="none"
      stroke="#e0f3e7" opacity={active}/>)}
    {tool?.id==='hose'&&<path d={`M468 61Q390 22 ${tip[0]} ${streamEnd}`}
      fill="none" stroke="#5baebf" strokeWidth={5} strokeLinecap="round"/>}
    {tool&&tool.id!=='hose'&&<path d={toolShapes[tool.id]} transform={`translate(${tip.join(' ')})`}
      fill="none" stroke="#4d6672" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round"/>}
    {reveal>0&&<g opacity={reveal} fill="none" stroke="#f2f0d8" strokeWidth={3}>
      <ellipse cx={332} cy={163} rx={59} ry={12}/>
      <ellipse cx={332} cy={163} rx={88} ry={19} opacity={.45}/>
    </g>}
  </svg>;
}
