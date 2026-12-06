import React,{useContext,useEffect,useMemo} from 'react';
import {Color,DoubleSide,MeshToonMaterial,Vector2} from 'three';
import {createCelPaint} from './materials.jsx';
import {createHullInk} from './outline.jsx';

const finishSettings={
  clay:{frequency:24,grain:.042},
  bark:{frequency:28,grain:.13},
  leaf:{frequency:19,grain:.08},
  stone:{frequency:33,grain:.13},
  sand:{frequency:55,grain:.10},
};

/** Depth bands for the environment materials below; null keeps the standard fog only. */
export const DepthHazeContext=React.createContext(null);

const hazeFragment=`
  #ifdef USE_FOG
    float hazeNear = hazeStrengths.x * smoothstep(hazeStarts.x, hazeStarts.x + hazeRanges.x, vFogDepth);
    float hazeFar = hazeStrengths.y * smoothstep(hazeStarts.y, hazeStarts.y + hazeRanges.y, vFogDepth);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeColorNear, hazeNear);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeColorFar, hazeFar);
  #endif`;

function createMatteSurface({color='#fff',type='clay',doubleSided=false,vertexColors=true,haze=null}){
  const {frequency,grain}=finishSettings[type];
  const material=new MeshToonMaterial({color,vertexColors});
  if(doubleSided)material.side=DoubleSide;
  material.customProgramCacheKey=()=>`lemo-matte-finish-${type}${haze?'-haze':''}`;
  material.onBeforeCompile=shader=>{
    shader.uniforms.fiberFrequency={value:frequency};
    shader.uniforms.fiberStrength={value:grain};
    shader.vertexShader='varying vec3 localSurface;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nlocalSurface=position;');
    shader.fragmentShader=`varying vec3 localSurface;
      uniform float fiberFrequency;
      uniform float fiberStrength;
      `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p = localSurface * fiberFrequency;
      float broad = sin(p.x * 0.37 + p.z + sin(p.y * 0.63)) * cos(p.y * 0.58 - p.z * 0.44);
      float fine = sin(p.x * 1.43 - p.z * 1.73) * cos(p.z + p.y * 1.31);
      float footprint = length(fwidth(p));
      float detailFade = 1.0 - smoothstep(0.14, 2.2, footprint);
      diffuseColor.rgb *= 1.0 + fiberStrength * (broad * 0.72 + fine * 0.28 * detailFade);`);
    if(haze){
      const near=haze[0],far=haze[1];
      // The haze mixes after colorspace_fragment, so the band colours are handed over already display-encoded.
      shader.uniforms.hazeStarts={value:new Vector2(near.start,far?far.start:1e6)};
      shader.uniforms.hazeRanges={value:new Vector2(near.range,far?far.range:1)};
      shader.uniforms.hazeStrengths={value:new Vector2(near.strength,far?far.strength:0)};
      shader.uniforms.hazeColorNear={value:new Color(near.color).convertLinearToSRGB()};
      shader.uniforms.hazeColorFar={value:new Color(far?far.color:near.color).convertLinearToSRGB()};
      shader.fragmentShader=`uniform vec2 hazeStarts;
        uniform vec2 hazeRanges;
        uniform vec2 hazeStrengths;
        uniform vec3 hazeColorNear;
        uniform vec3 hazeColorFar;
        `+shader.fragmentShader.replace('#include <fog_fragment>','#include <fog_fragment>'+hazeFragment);
    }
  };
  return material;
}

export function useMatteSurface(options){
  const {color,type,doubleSided,vertexColors}=options;
  const haze=useContext(DepthHazeContext);
  const material=useMemo(()=>createMatteSurface({color,type,doubleSided,vertexColors,haze}),
    [color,type,doubleSided,vertexColors,haze]);
  useEffect(()=>()=>material.dispose(),[material]);
  return material;
}

export function useSpeciesFinish({bands,thresholds=[.16,.59],key,ink='#26373b',inkWidth=.004,shadowStrength=.29}){
  const shade=useMemo(()=>createCelPaint({bands,thresholds,key,vertexColors:true,shadowStrength}),
    [bands,thresholds,key,shadowStrength]);
  const hull=useMemo(()=>createHullInk({color:ink,thickness:inkWidth}),[ink,inkWidth]);
  useEffect(()=>()=>{shade.dispose();hull.dispose();},[shade,hull]);
  return {paint:shade,outline:hull};
}
