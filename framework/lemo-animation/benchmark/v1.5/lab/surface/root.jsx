import React from 'react';
import {registerRoot} from 'remotion';
import {DoubleSide} from 'three';
import {FilmComposition,CanopyLeaf,WaterSurfaceFx} from '../../../../runtime/index.jsx';
import {scene,seconds,fps} from '../../../../../../films/ca-cung-thu/timeline.mjs';

const leafColors=['#2d6b46','#c5ba68'];
const surface={x:1.33,y:.02,z:.275};
const footprintSize=3.2;

function Leaf({interactions:q}){
  const y=1.401+(q.focus[1]-1.53);
  return <CanopyLeaf position={[1.51,y,-.015]} scale={[1.09,1,.59]}
    rotation={[-Math.PI/2+q.leafKick*.13,0,Math.PI/2]} shape="broad" palette={leafColors}/>;
}

const surfaceAction=(settings)=>function SurfaceAction({interactions:q}){
  return <>
    <Leaf interactions={q}/>
    <WaterSurfaceFx origin={[surface.x,surface.y,surface.z]} size={footprintSize} time={q.t} {...settings}/>
  </>;
};

// White disc of the same footprint, drawn over everything: it marks every pixel the shader may touch.
function FootprintAction({interactions:q}){
  return <>
    <Leaf interactions={q}/>
    <mesh position={[surface.x,surface.y,surface.z]} rotation={[-Math.PI/2,0,0]} renderOrder={999}>
      <circleGeometry args={[footprintSize/2,96]}/>
      <meshBasicMaterial color="#ffffff" side={DoubleSide} transparent depthTest={false} depthWrite={false} toneMapped={false}/>
    </mesh>
  </>;
}

const production=(Props)=>({
  profile:'shorts',frames:seconds*fps,narration:false,
  scenes:[{...scene,Props,Graphics:null}],
  titles:[],captions:[],audio:[],
});

const full=production(surfaceAction({}));
const before=production(Leaf);
const causticOnly=production(surfaceAction({fresnel:0}));
const fresnelOnly=production(surfaceAction({caustic:0}));

registerRoot(()=> <>
  <FilmComposition id="CaCungSurfaceAfter" production={full} defaultProps={{clean:true}}/>
  <FilmComposition id="CaCungSurfaceReview" production={full}/>
  <FilmComposition id="CaCungSurfaceBefore" production={before} defaultProps={{clean:true}}/>
  <FilmComposition id="CaCungSurfaceCausticOnly" production={causticOnly} defaultProps={{clean:true}}/>
  <FilmComposition id="CaCungSurfaceFresnelOnly" production={fresnelOnly} defaultProps={{clean:true}}/>
  <FilmComposition id="CaCungSurfaceFootprint" production={production(FootprintAction)} defaultProps={{clean:true}}/>
</>);
