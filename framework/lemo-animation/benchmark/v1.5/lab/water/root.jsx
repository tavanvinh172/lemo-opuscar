import React from 'react';
import {registerRoot} from 'remotion';
import {FilmComposition,CanopyLeaf} from '../../../../runtime/index.jsx';
import {WaterJet,DropletField,RippleRings} from '../../../../runtime/vfx/water.jsx';
import {scene,seconds,fps} from '../../../../../../films/ca-cung-thu/timeline.mjs';

const leafColors=['#2d6b46','#c5ba68'];

function LabAction({interactions:q}){
  const leafY=1.401+(q.focus[1]-1.53),jetAge=q.t-27.15,waterAge=q.t-q.waterAt;
  const jetFade=q.t<27.15?1:Math.max(0,1-(q.t-27.15)/.64);
  return <>
    <CanopyLeaf position={[1.51,leafY,-.015]} scale={[1.09,1,.59]}
      rotation={[-Math.PI/2+q.leafKick*.13,0,Math.PI/2]} shape="broad" palette={leafColors}/>
    {q.jetVisible&&jetFade>0&&<>
      <WaterJet from={q.launch} to={q.impact} progress={q.release} opacity={.88*jetFade}/>
      {q.t<27.35&&<DropletField origin={q.tip} age={Math.max(0,q.t-25.15)} count={10} seed={17}
        speed={1.25} spread={.75} size={.016} lifetime={.9}/>}
    </>}
    {jetAge>=0&&<DropletField origin={q.impact} age={jetAge} count={22} seed={29} speed={1.55}
      spread={1.05} size={.02} lifetime={1.15} color="#e2f4d9"/>}
    {waterAge>=0&&<RippleRings origin={q.landing} age={waterAge}/>}
  </>;
}

const production={
  profile:'shorts',frames:seconds*fps,narration:false,
  scenes:[{...scene,Props:LabAction,Graphics:null}],
  titles:[],captions:[],audio:[],
};

registerRoot(()=> <>
  <FilmComposition id="CaCungWaterAfter" production={production} defaultProps={{clean:true}}/>
  <FilmComposition id="CaCungWaterAfterReview" production={production}/>
</>);
