function poseAt({frame,fps,params},swimming){
  const t=frame/fps;
  const effort=params.effort??(swimming?.83:.32);
  const phase=t*7.8*(params.speed??1);
  return {phase,effort,gaze:params.gaze??0,breath:Math.sin(t*6.2)*.5+.5};
}

export const bettaBehaviors={
  swim:context=>poseAt(context,true),
  hover:context=>poseAt(context,false),
};

export function bettaBend(x,pose){
  const tail=Math.max(0,Math.min(1.6,(.39-x)/1.02));
  return Math.sin(pose.phase-tail*3.2)*tail*tail*.116*pose.effort;
}
