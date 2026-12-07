import React, {useEffect, useMemo} from 'react';
import {DoubleSide, MeshStandardMaterial} from 'three';
import {evertedSkin, filmCutoff} from './ecdysis.mjs';

function transparentScales() {
  const material=new MeshStandardMaterial({vertexColors:true,transparent:true,side:DoubleSide,
    depthWrite:false,roughness:.48,metalness:.015,opacity:.53,color:'#ece6d5'});
  material.customProgramCacheKey=()=> 'mo-006-exuvium';
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 vShedScale;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvShedScale = uv;');
    shader.fragmentShader='varying vec2 vShedScale;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 coords = vShedScale * vec2(104., 23.);
      coords.x += 0.5 * mod(floor(coords.y), 2.);
      vec2 p = abs(fract(coords) - 0.5);
      float d = length(vec2(p.x*1.13 + p.y*.28, p.y*1.45));
      float thickness = max(fwidth(d), .024);
      float seams = smoothstep(.56-thickness, .56+thickness, d);
      float scute = smoothstep(.42,.50,abs(fract(vShedScale.x*75.)-.5));
      float ventral = 1. - smoothstep(-.90,-.61,cos(vShedScale.y*6.28319));
      float resolveScales = 1.-smoothstep(.19,.58,length(fwidth(coords)));
      float lines = mix(seams,scute,ventral)*resolveScales;
      float grazing = pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))), 2.5);
      outgoingLight *= 1. + .29*grazing - .20*lines;
      diffuseColor.a *= .76 + .18*grazing + .16*lines;
      #include <opaque_fragment>`);
  };
  return material;
}

export function SkinFilm({pose,amount,t}) {
  const geometry=useMemo(()=>amount<filmCutoff?null:evertedSkin({pose,amount,t}),[pose,amount,t]);
  const material=useMemo(transparentScales,[]);
  useEffect(()=>()=>geometry?.dispose(),[geometry]);
  useEffect(()=>()=>material.dispose(),[material]);
  if(!geometry)return null;
  return <mesh geometry={geometry} material={material} renderOrder={9} frustumCulled={false}/>;
}
