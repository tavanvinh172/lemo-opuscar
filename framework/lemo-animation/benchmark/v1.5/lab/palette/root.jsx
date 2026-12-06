import React from 'react';
import {registerRoot} from 'remotion';
import {FilmComposition,CanopyLeaf,BackdropGradient,tintShadow} from '../../../../runtime/index.jsx';
import {scene,seconds,fps} from '../../../../../../films/ca-cung-thu/timeline.mjs';

const leafColors=['#2d6b46','#c5ba68'];
const palette={
  terrain:['#284a43','#737a52','#828d5d'],
  canopy:['#11372c','#86a54e'],
  kelp:['#163f39','#93b477'],
  nearWood:['#2c2724','#a27952'],
  distantWood:['#456257','#98a884'],
  contactColor:'#ff0000',
};
const options={...scene.options,palette,contactShadows:true};

function PaletteAction({interactions:q}){
  const leafY=1.401+(q.focus[1]-1.53);
  return <>
    <CanopyLeaf position={[1.51,leafY,-.015]} scale={[1.09,1,.59]}
      rotation={[-Math.PI/2+q.leafKick*.13,0,Math.PI/2]} shape="broad" palette={leafColors}/>
    <BackdropGradient bottom="#8db39f" horizon="#8db39f" top="#c6d3ac"/>
  </>;
}

const production={
  profile:'shorts',frames:seconds*fps,narration:false,
  scenes:[{...scene,options,Props:PaletteAction,Graphics:null}],
  titles:[],captions:[],audio:[],
};

registerRoot(()=> <>
  <FilmComposition id="CaCungPaletteAfter" production={production} defaultProps={{clean:true}}/>
  <FilmComposition id="CaCungPaletteReview" production={production}/>
</>);
