const profile=(width,height,fps,safe,typography,frameOccupancy)=>Object.freeze({
  width,height,fps,safe:Object.freeze(safe),typography:Object.freeze(typography),frameOccupancy,narration:false,
});
export const productionProfiles=Object.freeze({
  shorts:profile(1080,1920,24,{top:164,right:156,bottom:290,left:76},
    {title:104,caption:48,label:32},.88),
  standard:profile(1920,1080,24,{top:70,right:96,bottom:80,left:96},
    {title:92,caption:44,label:29},.87),
  showcase:profile(1440,900,24,{top:60,right:74,bottom:66,left:74},
    {title:72,caption:33,label:24},.86),
});

export function getProductionProfile(id,{fps,narration}={}){
  if(!Object.hasOwn(productionProfiles,id))throw new Error('Unknown production profile: '+id);
  const baseline=productionProfiles[id];
  if(fps!==undefined&&(!Number.isInteger(fps)||fps<=0))throw new Error('Invalid FPS');
  return {...baseline,fps:fps??baseline.fps,narration:narration??baseline.narration};
}

export function frameCamera(view,profile,horizontalSpan){
  if(horizontalSpan===undefined)return view;
  const {safe,width,height,frameOccupancy}=profile;
  const usableAspect=(width-safe.left-safe.right)/height;
  const distance=horizontalSpan/(2*Math.tan(view.fov*Math.PI/360)*usableAspect*frameOccupancy);
  const offset=view.position.map((coordinate,i)=>coordinate-view.target[i]);
  const ratio=distance/Math.hypot(...offset);
  return {...view,position:view.target.map((coordinate,i)=>coordinate+offset[i]*ratio)};
}
