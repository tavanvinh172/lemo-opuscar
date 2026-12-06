import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill,Audio,Composition,Sequence,registerRoot,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {NoToneMapping,PCFShadowMap} from 'three';
import {ArtCamera} from '../art-style-kit/camera.jsx';
import {Daylight} from '../art-style-kit/lighting.jsx';
import {ArticulatedKep} from '../rig/asset.jsx';
import {behaviors,sampleBehavior} from '../rig/behaviors.mjs';
import {storyCameras,cameraPurposes} from '../cinematography/cameras.mjs';
import {Cricket,EducationSet,Tweezers} from './set.jsx';
import {Captions} from './captions.jsx';
import {educationCamera,shots,stateAt,FPS,FRAMES,SCALE,TRACK_Z,FLOOR} from './timeline.mjs';

function Canvas({view,children}){
  const {width,height}=useVideoConfig();
  return <ThreeCanvas width={width} height={height} dpr={1} shadows={{type:PCFShadowMap}}
    gl={{antialias:true,toneMapping:NoToneMapping}}>
    <color attach="background" args={['#b9d4c8']} />
    <ArtCamera view={view} /><Daylight />{children}
  </ThreeCanvas>;
}

function Shot({shot,rich}){
  const state=stateAt(useCurrentFrame()+shot.start);
  const view=educationCamera(shot,state);
  return <Canvas view={view}>
    <EducationSet exterior={shot.id==='resolve'} rich={rich} cutaway={shot.id==='explain'&&state.t>=10.0}/>
    <ArticulatedKep pose={state.pose} position={[state.x,FLOOR,TRACK_Z]} heading={state.heading}
      scale={SCALE} softenClaws shadowStrength={.52} />
    {state.cricketVisible&&<Cricket at={state.cricketAt} clock={state.t} alive={state.t<19.47} />}
    {state.remove&&<Tweezers at={state.tweezersAt} spread={state.spread} />}
  </Canvas>;
}

const voices=[
  [.18,'01-hook'],[3.95,'02-refusal'],[8.02,'03-molt'],[15.69,'04-remove'],[21.56,'05-result'],
];
function Sound(){
  return <>
    {voices.map(([time,id])=><Sequence key={id} from={Math.round(FPS*time)} name={id}>
      <Audio src={staticFile(`education-voice/${id}.wav`)} volume={.9} />
    </Sequence>)}
    <Audio src={staticFile('education-sfx.wav')} />
  </>;
}
function Film({rich=true,mute=false}){
  const frame=useCurrentFrame();
  return <AbsoluteFill data-education-frame={frame}>
    {shots.map(shot=><Sequence key={shot.id} from={shot.start} durationInFrames={shot.end-shot.start} name={shot.name}>
      <Shot shot={shot} rich={rich}/>
    </Sequence>)}
    <Captions />
    {!mute&&<Sound />}
  </AbsoluteFill>;
}

const modes=Object.keys(behaviors);
const cameraNames=Object.keys(storyCameras);
const distanceByMode={Explore:.48,Walk:.65,Retreat:-.48,Hide:.27};

function Gallery({cameraLibrary=false,ground=false,rich=false}){
  const frame=useCurrentFrame();
  const index=Math.floor(frame/60);
  const cameraName=cameraNames[index];
  const mode=cameraLibrary ? (cameraName==='tracking' ? 'Walk' : 'Inspect') : modes[index];
  const local=frame%60;
  const sample=sampleBehavior({mode,start:0,end:60,distance:distanceByMode[mode]??0},local);
  const target=[cameraName==='tracking'&&cameraLibrary ? sample.distance-.15 : 0,.26,-.13];
  const cameraOptions=cameraName==='dolly' ? {from:[-1,1.4,3.8],to:[-.8,.65,2.15]} : {};
  const view=cameraLibrary ? storyCameras[cameraName]({target,progress:local/60,...cameraOptions}) : ground
    ? storyCameras.tracking({target:[sample.distance*.7,.18,-.10],offset:[-.36,.14,2.58],fov:44})
    : storyCameras.medium({target,offset:[-1.55,1.98,4.14],fov:40});
  return <AbsoluteFill>
    <Canvas view={view}>
      {rich&&<EducationSet rich />}
      {!rich&&<mesh position={[0,-.045,0]} receiveShadow>
        <boxGeometry args={[11,.08,8]} /><meshLambertMaterial color="#b89d79" />
      </mesh>}
      <ArticulatedKep pose={sample.pose} position={[sample.distance-.21,FLOOR,TRACK_Z]} scale={SCALE}
        softenClaws shadowStrength={.42}/>
      {!cameraLibrary&&mode==='Feed'&&<group scale={.68} position={[.51,.015,-.08]} rotation={[0,Math.PI,0]}>
        <Cricket at={[0,0,0]} clock={local/FPS} alive={local<22}/>
      </group>}
    </Canvas>
    <div style={{position:'absolute',top:46,left:48,color:'#25333a',font:'bold 44px Arial',
      background:'#f5e3bd',padding:'12px 18px',borderRadius:8}}>
      {cameraLibrary ? cameraName : mode}
      {cameraLibrary&&<div style={{fontSize:21,marginTop:8}}>{cameraPurposes[cameraName]}</div>}
    </div>
  </AbsoluteFill>;
}

function BenchmarkStage({detail}){
  const frame=useCurrentFrame();
  const action=sampleBehavior({mode:'Walk',start:0,end:60,distance:.62},frame);
  const view=storyCameras.medium({target:[0,.25,TRACK_Z],fov:43});
  return <Canvas view={view}>
    {detail>0&&<EducationSet rich={detail===2}/>}
    <ArticulatedKep pose={action.pose} position={[action.distance-.30,FLOOR,TRACK_Z]} scale={SCALE}
      softenClaws shadowStrength={.52}/>
    {detail===2&&<>
      <Cricket at={[-.62,0,.13]} clock={frame/FPS}/>
      <Tweezers at={[-.60,.55,.13]} spread={.075}/>
    </>}
  </Canvas>;
}

function Root(){
  return <>
    <Composition id="DungChoBoCapAnLucNay" component={Film} fps={FPS} width={1080} height={1920}
      durationInFrames={FRAMES} defaultProps={{rich:true,mute:false}} />
    <Composition id="BehaviorLibrary" component={Gallery} fps={FPS} width={1200} height={750}
      durationInFrames={60*modes.length} />
    <Composition id="KepGroundCheck" component={Gallery} fps={FPS} width={1200} height={750}
      durationInFrames={60*modes.length} defaultProps={{ground:true}} />
    <Composition id="CameraLibrary" component={Gallery} fps={FPS} width={1200} height={750}
      durationInFrames={60*cameraNames.length} defaultProps={{cameraLibrary:true,rich:true}} />
    <Composition id="BenchmarkStage" component={BenchmarkStage} fps={FPS} width={1080} height={1920}
      durationInFrames={60} defaultProps={{detail:2}} />
  </>;
}
registerRoot(Root);
