function finite(value,name){
  if(!Number.isFinite(value))throw new Error(`${name} must be a finite number`);
  return value;
}

function unit(value,name){
  if(!Number.isFinite(value)||value<0||value>1)throw new Error(`${name} must be within [0,1]`);
  return value;
}

// Uniform values for the water surface overlay. Kept pure so the shader input is testable and
// frame-based: the same props always produce the same uniforms, with no accumulated state.
// `hole` is the fraction of the half-size kept clear at the centre, so a jet or a splash stays readable.
export function surfaceUniforms({time=0,scale=2.2,caustic=.6,fresnel=.25,glint=.5,hole=0,opacity=.9}={}){
  finite(time,'Surface time');
  if(!Number.isFinite(scale)||scale<=0)throw new Error('Surface scale must be a positive number');
  unit(caustic,'Surface caustic');
  unit(fresnel,'Surface fresnel');
  unit(glint,'Surface glint');
  unit(hole,'Surface hole');
  unit(opacity,'Surface opacity');
  return {uTime:time,uScale:scale,uCaustic:caustic,uFresnel:fresnel,uGlint:glint,uHole:hole,uOpacity:opacity};
}
