import {smooth} from '../../framework/lemo-animation/runtime/mesh.mjs';
import {actionPhase,fallAt,pointBetween,avoidPoint} from '../../framework/lemo-animation/runtime/interaction/acting.mjs';
import {archerMouth} from '../../framework/lemo-animation/runtime/characters/archerfish/behaviors.mjs';

export const fps=24,seconds=48;
const span=(start,end,data)=>({start:start*fps,end:end*fps,...data});
const rest=[.93,1.53,-.015],impact=[.90,1.61,-.012],landing=[1.33,.017,.275];
const launch=[-.16,-.018,.058],releaseAt=25.15,impactAt=27.15,waterAt=33.42,catchAt=35.58;
const bendAt=24.80, prepareAt=16.5, aimPitch=.93;
const rocks=[2.10,-1.83,-.27];

function restAt(t){
  const bend=.018*Math.sin(t*2.29);
  return [rest[0],rest[1]+bend,rest[2]];
}

export function jetPoint(from,to,p){
  const point=pointBetween(from,to,p);
  point[0]+=.12*Math.sin(Math.PI*p);
  return point;
}

export function choreography({frame}){
  const time=frame/fps;
  const t=time<3?26.94+time*1.35:time;
  const focus=restAt(t);
  const release=smooth(releaseAt,impactAt,t);
  const flight=Math.max(0,Math.min(1,(t-impactAt)/(waterAt-impactAt)));
  const beat=actionPhase(t,{anticipate:20,action:releaseAt,impact:impactAt,recover:32,end:38});
  const rise=smooth(prepareAt,bendAt,t), investigate=smooth(9.7,16.6,t);
  const shove=smooth(27.8,31.4,t), catchTime=smooth(32,catchAt,t);
  const retreat=smooth(40.15,47.6,t);
  const yaw=Math.PI*.91*smooth(37.9,41.55,t);
  const aim=aimPitch*rise*(1-shove)+.48*catchTime*(1-retreat);
  const fishNoseBefore=[-.91+.48*smooth(3,9.8,t)+investigate*.21,-.71+investigate*.15,.092];
  const fishNoseStaged=pointBetween(fishNoseBefore,launch,rise);
  const fishNosePull=pointBetween(fishNoseStaged,[-.30,-.48,.095],shove);
  const fishNoseChase=pointBetween(fishNosePull,landing,catchTime);
  const fishNose=pointBetween(fishNoseChase,[-1.56,-.43,1.12],retreat);
  const offset=archerMouth({position:[0,0,0],pitch:aim,yaw});
  const rawFish=fishNose.map((coordinate,i)=>coordinate-offset[i]);
  const fishPosition=avoidPoint(rawFish,rocks,.79);
  const fishMouth=archerMouth({position:fishPosition,pitch:aim,yaw});
  const exit=smooth(0,.13,flight);
  const drop=Math.max(0,(flight-.112)/.888);
  const offLeaf=[focus[0]+.08,focus[1]+.042,.62];
  const flyPosition=t<impactAt?focus:pointBetween(focus,fallAt(offLeaf,landing,drop,{sway:.10}),exit);
  const mouthPulse=smooth(releaseAt-.15,releaseAt+.19,t)*(1-smooth(impactAt,impactAt+.69,t));
  const leafKick=smooth(impactAt,impactAt+.23,t)*(1-smooth(impactAt+.25,impactAt+1.2,t));
  const jetVisible=t>=releaseAt&&t<impactAt+.64;
  const tip=jetPoint(launch,impact,release);
  return {time,t,focus,landing,launch,impact,fishPosition,fishMouth,flyPosition,aim,yaw,release,flight,tip,beat,
    waterAt,catchAt,leafKick,jetVisible,mouthPulse,retreat,flyScale:.75,
    flyVisible:t<catchAt+.05,focused:investigate};
}

function fishParams({interactions:q,transition}){
  return {position:q.fishPosition,pitch:q.aim,yaw:q.yaw,target:q.focus,clock:q.t,
    aim:.40+.60*q.focused,transition,jet:q.mouthPulse,jaw:.24*q.mouthPulse+.12*smooth(34.7,35.5,q.t)*(1-smooth(35.7,36.0,q.t)),
    effort:.31+.22*(1-q.focused)-.10*q.beat.anticipation+.41*smooth(31.8,34.5,q.t)*(1-smooth(35.6,37,q.t))+.24*q.retreat};
}
function flyParams({interactions:q}){
  const airborne=q.t>=impactAt&&q.t<waterAt;
  const wobble=Math.sin(Math.PI*Math.max(0,(q.flight-.10)/.90));
  return {position:q.flyPosition,clock:q.t,grip:airborne?1-smooth(0,.16,q.flight):1,
    impact:q.leafKick,alert:.30*q.focused,size:q.flyVisible?q.flyScale:0,
    rotation:airborne?[1.93*wobble,.30+wobble*.72,2.45*wobble]:
      [0,.24,0]} ;
}
const fishCues=[
  span(0,3,{behavior:'shoot',params:fishParams}),span(3,10,{behavior:'glide',params:fishParams}),
  span(10,17,{behavior:'watch',blendIn:20,params:fishParams}),
  span(17,24,{behavior:'brace',blendIn:18,params:fishParams}),
  span(24,31,{behavior:'shoot',params:fishParams}),
  span(31,40,{behavior:'intercept',params:fishParams}),span(40,48,{behavior:'recover',params:fishParams}),
];
const flyCues=[
  span(0,3,{behavior:'tumble',params:flyParams}),span(3,12,{behavior:'perch',params:flyParams}),
  span(12,27,{behavior:'alert',params:flyParams}),span(27,34,{behavior:'tumble',params:flyParams}),
  span(34,48,{behavior:'float',params:flyParams}),
];
const fishHead=({interactions:{fishPosition,aim}})=>[fishPosition[0]+.63*Math.cos(aim),fishPosition[1]+.205+.6*Math.sin(aim),fishPosition[2]];
export const shots=[
  span(0,3,{camera:'macro',purpose:'Cho thấy nước đập tới, chân ruồi rời cạnh lá.',
    horizontalSpan:1.35,args:ctx=>({target:pointBetween([.90,1.39,.03],
      ctx.interactions.flyPosition,.51*smooth(.8,2.9,ctx.frame/fps)),offset:[.20,.31,2.32],fov:37})}),
  span(3,10,{camera:'reveal',purpose:'Đặt cá và ruồi ở hai phía mặt nước.',
    horizontalSpan:3.67,args:{target:[-.58,.36,-.06],from:[-.42,.60,3.8],to:[.28,.47,3.6],fov:40}}),
  span(10,17,{camera:'tracking',purpose:'Đọc cá hãm đuôi và chuyển điểm nhìn lên lá.',
    horizontalSpan:2.5,args:ctx=>({target:[ctx.interactions.fishPosition[0]+.30,-.64,.12],
      offset:[.37,.38,4.32],fov:39})}),
  span(17,24,{camera:'closeUp',purpose:'Thấy mắt, miệng lên sát ranh giới nước.',
    horizontalSpan:1.65,args:ctx=>({target:fishHead(ctx),offset:[.55,.27,2.92],fov:36})}),
  span(24,31,{camera:'cutaway',purpose:'Lộ đường tia liên tục từ miệng qua mặt nước tới ruồi.',
    horizontalSpan:2.89,args:{target:[.17,.54,.01],offset:[.27,.05,4.9],fov:36}}),
  span(31,35,{camera:'tracking',purpose:'Theo quỹ đạo rơi rồi giữ vùng tiếp nước.',
    horizontalSpan:1.92,args:ctx=>({target:[1.21,ctx.interactions.flyPosition[1]-.07,.195],
      offset:[.32,.36,3.2],fov:36})}),
  span(35,40,{camera:'medium',purpose:'Đọc miệng cá tới điểm mồi và mồi rời khung.',
    horizontalSpan:2.57,args:{target:[.53,-.34,.27],offset:[.20,.50,4],fov:39}}),
  span(40,48,{camera:'dolly',purpose:'Mở khung khi cá rời đi và gợn nước lắng.',
    horizontalSpan:3.3,args:{target:[-.31,.28,.10],from:[.24,.64,4],to:[-.75,1.1,6.9],fov:42}}),
];

export const captions=[
  span(3.55,8.7,{content:'Ở rừng ngập mặn, bữa ăn có thể ở trên mặt nước.'}),
  span(10.6,15.3,{content:'Cá cung nhìn lên con ruồi đang đậu trên lá.'}),
  span(18,22.9,{content:'Cá đưa miệng lên sát mặt nước và lấy hướng.'}),
  span(24.7,29.8,{content:'Một tia nước phóng lên, đánh bật con mồi.'}),
  span(32.4,37.4,{content:'Con mồi rơi xuống nước. Cá bơi tới đón.'}),
  span(42.2,47.7,{content:'Nhờ tia nước, cá cung kiếm ăn cả phía trên mặt nước.'}),
];
export const scene={start:0,end:seconds*fps,environment:'mangrove-tide',
  options:{seed:37,density:1.08,waterOpacity:.25,fog:.046,background:'#8db39f'},interactions:choreography,
  actors:[{key:'fish',id:'archer',cues:fishCues},{key:'fly',id:'leafFly',cues:flyCues}],
  shots,fadeOut:14};
