import React from 'react';
import {registerRoot} from 'remotion';
import {FilmComposition,CanopyLeaf,WaterRipples} from '../../../../runtime/index.jsx';
import {scene,seconds,fps} from '../../../../../../films/ca-cung-thu/timeline.mjs';

const leafColors=['#2d6b46','#c5ba68'];
const splash={x:1.33,y:.024,z:.275};
const events=[{x:splash.x,z:splash.z,at:33.42,strength:1},
  {x:splash.x,z:splash.z,at:33.74,strength:.72},
  {x:splash.x,z:splash.z,at:34.06,strength:.5}];

function RippleAction({interactions:q}){
  const y=1.401+(q.focus[1]-1.53);
  return <>
    <CanopyLeaf position={[1.51,y,-.015]} scale={[1.09,1,.59]}
      rotation={[-Math.PI/2+q.leafKick*.13,0,Math.PI/2]} shape="broad" palette={leafColors}/>
    <WaterRipples origin={[splash.x,splash.y,splash.z]} events={events} time={q.t} size={4.6}/>
  </>;
}

const production={
  profile:'shorts',frames:seconds*fps,narration:false,
  scenes:[{...scene,Props:RippleAction,Graphics:null}],
  titles:[],captions:[],audio:[],
};

registerRoot(()=> <>
  <FilmComposition id="CaCungRippleAfter" production={production} defaultProps={{clean:true}}/>
  <FilmComposition id="CaCungRippleReview" production={production}/>
</>);
