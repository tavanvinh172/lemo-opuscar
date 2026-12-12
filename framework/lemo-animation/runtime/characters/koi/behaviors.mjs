import {smooth} from '../../mesh.mjs';

const defaults={swim:.66,hover:.24,turn:.82,surface:.42,feed:.38,jump:.95};

function motion(context,mode){
  const {frame,fps,progress=0,params}=context;
  const t=frame/fps;
  const effort=params.effort??defaults[mode];
  const speed=params.speed??1;
  const phase=t*(4.4+5.6*effort)*speed;
  const common={phase,effort,speed,t,x:0,y:0,z:0,yaw:params.heading??0,roll:0,pitch:0,
    bend:.10,finSpread:1,mouth:0,gulp:0};
  if(mode==='swim'){
    return {...common,bend:.085+.075*effort,roll:.035*effort*Math.sin(phase*.43+.7),
      yaw:(params.heading??0)+.045*effort*Math.sin(phase*.29),finSpread:.95};
  }
  if(mode==='hover'){
    return {...common,bend:.050+.026*effort,roll:.025*Math.sin(phase*.34),
      pitch:.015*Math.sin(phase*.22),finSpread:1.16};
  }
  if(mode==='turn'){
    const angle=params.turnAngle??Math.PI*.6;
    return {...common,yaw:(params.heading??0)+angle*smooth(.18,.92,progress),
      bend:.12+.075*effort,roll:.06*Math.sin(Math.PI*progress),finSpread:1.08};
  }
  if(mode==='surface'){
    const gulp=.5+.5*Math.sin(t*3.4);
    return {...common,bend:.050,pitch:.40+.035*Math.sin(t*1.7),mouth:.55+.45*gulp,
      finSpread:1.22,roll:.035*Math.sin(t*1.2)};
  }
  if(mode==='feed'){
    const nibble=.5+.5*Math.sin(t*5.1);
    return {...common,bend:.060,pitch:-.16+.035*Math.sin(t*2.2),mouth:.35*nibble,
      finSpread:1.05};
  }
  if(mode==='jump'){
    return {...common,bend:.16+.05*Math.sin(t*9.5),pitch:params.pitch??.32,roll:params.roll??0,
      mouth:.72,finSpread:.72};
  }
  throw new Error('Unknown koi behavior: '+mode);
}

export const koiBehaviors={
  swim:context=>motion(context,'swim'),
  hover:context=>motion(context,'hover'),
  turn:context=>motion(context,'turn'),
  surface:context=>motion(context,'surface'),
  feed:context=>motion(context,'feed'),
  jump:context=>motion(context,'jump'),
};
