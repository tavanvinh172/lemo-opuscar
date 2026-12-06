import React from 'react';
import {registerRoot} from 'remotion';
import {FilmComposition,ContactShadow,tintShadow} from '../../../../runtime/index.jsx';
import {seconds} from '../../../../../../films/ca-cung-thu/timeline.mjs';

const top=-.35;
const frames=seconds*24;
const shots=[{start:0,end:frames,camera:'macro',
  args:{target:[0,-.05,-.4],offset:[.9,.75,2.4],fov:34}}];

function Studio({contact}){
  return function ContactStudio(){
    return <>
      <mesh position={[0,top-.08,-.4]} receiveShadow>
        <boxGeometry args={[7,.16,7]}/>
        <meshStandardMaterial color="#6d7851" roughness={.94}/>
      </mesh>
      <mesh position={[0,top+.34,-.4]} receiveShadow>
        <sphereGeometry args={[.34,48,32]}/>
        <meshStandardMaterial color="#c8a86b" roughness={.55}/>
      </mesh>
      {contact&&<ContactShadow position={[0,top+.004,-.4]} radius={.78} opacity={.42}
        color={tintShadow('#173b37','#8b9a72',.1)} inner={.1} segments={48}/>}
    </>;
  };
}

const production=(contact)=>({
  profile:'shorts',frames,narration:false,
  scenes:[{start:0,end:frames,environment:'sunlit-meadow',
    options:{fog:.02,background:'#c3cfa8'},shots,Props:Studio({contact}),Graphics:null}],
  titles:[],captions:[],audio:[],
});

registerRoot(()=> <>
  <FilmComposition id="CaCungContactBefore" production={production(false)} defaultProps={{clean:true}}/>
  <FilmComposition id="CaCungContactAfter" production={production(true)} defaultProps={{clean:true}}/>
</>);
