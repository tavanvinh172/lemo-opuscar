import React,{useEffect,useMemo} from 'react';
import {DoubleSide,MeshToonMaterial} from 'three';
import {createCelPaint} from './materials.jsx';
import {createHullInk} from './outline.jsx';

const finishSettings={
  clay:{frequency:24,grain:.042},
  bark:{frequency:28,grain:.13},
  leaf:{frequency:19,grain:.08},
  stone:{frequency:33,grain:.13},
  sand:{frequency:55,grain:.10},
};

function createMatteSurface({color='#fff',type='clay',doubleSided=false,vertexColors=true}){
  const {frequency,grain}=finishSettings[type];
  const material=new MeshToonMaterial({color,vertexColors});
  if(doubleSided)material.side=DoubleSide;
  material.customProgramCacheKey=()=>`lemo-matte-finish-${type}`;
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
  };
  return material;
}

export function useMatteSurface(options){
  const {color,type,doubleSided,vertexColors}=options;
  const material=useMemo(()=>createMatteSurface({color,type,doubleSided,vertexColors}),
    [color,type,doubleSided,vertexColors]);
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
