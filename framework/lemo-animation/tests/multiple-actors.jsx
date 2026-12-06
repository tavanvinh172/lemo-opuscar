import React from 'react';
import {Composition,registerRoot,useCurrentFrame} from 'remotion';
import {Character,ShowcaseCanvas,createBranch,Branch} from '../runtime/index.jsx';

const surface=createBranch({points:[[-2.8,-.5,0],[0,-.46,-.12],[3,-.28,-.30]],radius:.16});
function Fixture(){
  const frame=useCurrentFrame();
  return <ShowcaseCanvas width={960} height={640} background="#839a76"
    view={{position:[.7,1.6,6.2],target:[0,.13,0],fov:39}}>
    <Branch surface={surface}/>
    <Character key="la-one" id="la" behavior="observe" frame={frame} params={{surface,from:2.0}}/>
    <Character key="la-two" id="la" behavior="step-perch" frame={frame} duration={70}
      params={{surface,from:3.65,to:4.2}}/>
    <Character id="kep" behavior="Defensive" frame={frame} duration={70}
      position={[-.13,-.9,.88]} scale={.58} params={{detail:'preview'}}/>
  </ShowcaseCanvas>;
}
registerRoot(()=> <Composition id="MultipleActors" component={Fixture} width={960} height={640}
  fps={24} durationInFrames={72}/>);
