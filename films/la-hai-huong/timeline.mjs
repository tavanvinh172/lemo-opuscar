import {smooth} from '../../framework/lemo-animation/runtime/mesh.mjs';
import {createBranch} from '../../framework/lemo-animation/runtime/environments/branch.mjs';

export const fps=24, duration=48;
const span=(start,end,props)=>({start:start*fps,end:end*fps,...props});
export const perch=createBranch({points:[[-3.8,-.79,.35],[-1.9,-.64,.12],[-.3,-.56,0],
  [1.3,-.47,-.13],[2.6,-.31,-.37],[3.9,-.20,-.48]],radius:.159});
export const forest={
  branch:perch,seed:5,stones:6,background:'#7a9272',fog:.043,
  plants:[[-3.6,-2.1],[-1.87,-2.6],[.6,-2.7],[2.37,-2.5],[3.5,-.8],[-3.2,1.8]],
  canopy:[
    {position:[-1.75,1.20,-1.92],scale:[1.4,1.7,1.3],seed:4},
    {position:[1.25,1.48,-2.05],scale:[1.6,1.3,1.3],seed:2},
    {position:[-.82,.75,-1.80],scale:[1.4,.90,1.4],seed:7},
    {position:[2.74,.33,-1.21],scale:[.96,1.4,1.2],seed:10},
    {position:[-2.6,-.65,.69],scale:[.73,1.2,.80],seed:1},
    {position:[1.5,-.16,-1.4],scale:[1.18,1.6,1.2],seed:3},
    {position:[-.75,-.73,-.97],scale:[.54,.69,.79],seed:8},
  ],
};
const start=3.02, end=3.58;
export function forestInteractions({frame}){
  const t=frame/fps;
  const firstHit=smooth(2.8,4.0,t);
  const converge=smooth(35.0,38.1,t);
  const near=[1.08+.61*converge,.31+.03*Math.sin(t*3.1),.89-.73*converge];
  const far=[.85,.64+.065*Math.sin(t*1.8),-.90];
  return {near,far,firstHit,converge};
}

const cues=[
  span(0,23,{behavior:'observe',params:({frame,interactions:{near,far,firstHit}})=>({
    surface:perch,from:start,clock:frame/fps,targets:[far,near],
    gazeBlend:firstHit*(.72+.12*Math.sin(frame/fps*1.8)),
  })}),
  span(23,34,{behavior:'step-perch',blendIn:34,params:({frame,progress,interactions:{near,far}})=>({
    surface:perch,from:start,to:end,clock:frame/fps,targets:[far,near],
    gazeBlend:.72+.12*Math.sin(frame/fps*1.8)*(1-smooth(.8,1,progress)),
  })}),
  span(34,48,{behavior:'focus',blendIn:72,params:({frame,interactions:{near,far,converge}})=>({
    surface:perch,from:end,clock:frame/fps,
    targets:[far.map((coordinate,i)=>coordinate+(near[i]-coordinate)*converge),near],
    gazeBlend:.72+.28*converge,
  })}),
];
const actor=({actors})=>actors[0].sample.pose;
const head=({actors})=>[actor({actors}).x+.62,actor({actors}).y+.29,actor({actors}).z-.06];
export const shots=[
  span(0,6,{camera:'dolly',purpose:'Định vị Lá trên đường cành và dẫn vào câu hỏi.',
    horizontalSpan:2.86,args:{target:[-.82,.16,0],from:[-.95,1.55,4.8],to:[.13,1.12,4.2],fov:39}}),
  span(6,15,{camera:'orbit',purpose:'Cho thấy mắt tháp xoay, chuyển dần tới góc gần chính diện.',
    horizontalSpan:1.15,args:ctx=>({target:head(ctx),radius:2.9,height:.53,from:.52,to:1.13,fov:37})}),
  span(15,23,{camera:'tracking',purpose:'Nhìn được cả hai vùng quan sát và hai đường minh họa.',
    horizontalSpan:2.59,args:ctx=>({target:[.17,.28,0],offset:[2.45,3.6,.41],fov:38})}),
  span(23,34,{camera:'tracking',purpose:'Thấy chân nhấc, thân tiến, ngón trở về mặt cành.',
    horizontalSpan:2.65,args:ctx=>({target:[actor(ctx).x-.30,actor(ctx).y-.12,actor(ctx).z],offset:[.54,.47,3.4],fov:34})}),
  span(34,42,{camera:'tracking',purpose:'Nhìn hai mắt cùng hướng về con mồi.',
    horizontalSpan:2.08,args:ctx=>({target:[.36,.30,0],offset:[3.65,2.5,.34],fov:37})}),
  span(42,48,{camera:'dolly',purpose:'Trả mắt về bối cảnh và nhắc lại hai chế độ quan sát.',
    horizontalSpan:3.0,args:{target:[-.25,.14,0],from:[2,1.3,3.7],to:[.91,1.36,4.6],fov:39}}),
];
export const captions=[
  span(1,5.5,{content:'Lá có thể nhìn hai hướng cùng lúc.'}),
  span(6.4,10.4,{content:'Mỗi mắt nằm trong một tháp mí có thể xoay.'}),
  span(10.6,14.8,{content:'Khi dò tìm, hai mắt thường đổi hướng khác nhau.'}),
  span(15.3,22.6,{content:'Mỗi mắt có thể theo dõi một vùng riêng.'}),
  span(23.4,28.4,{content:'Lá chậm rãi tiến dọc cành.'}),
  span(28.6,33.5,{content:'Một chân nhấc lên, những chân khác giữ chỗ bám.'}),
  span(34.4,38.3,{content:'Khi chú ý đến con mồi, Lá đổi cách nhìn.'}),
  span(38.5,41.8,{content:'Cả hai mắt cùng hướng về một mục tiêu.'}),
  span(42.5,47.8,{content:'Tách hướng để dò tìm.\nPhối hợp để theo dõi con mồi.'}),
];

export const scene={start:0,end:duration*fps,environment:'tropical-perch',options:forest,
  interactions:forestInteractions,actors:[{key:'la',id:'la',cues}],shots,fadeIn:12,fadeOut:18};
