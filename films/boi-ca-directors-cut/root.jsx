import React from 'react';
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame,useVideoConfig} from 'remotion';
import {Branch,Environment,RuntimeCharacter,ShowcaseCanvas,environmentLight,getEnvironment,getProductionProfile}
  from '../../framework/lemo-animation/runtime/index.jsx';
import {ContactWater,WaterCaustics,waterCameraLight} from '../../framework/lemo-animation/runtime/vfx/contact-water.jsx';
import {flightWindow} from '../../framework/lemo-animation/runtime/characters/kingfisher/flight.mjs';
import {cameraAt} from './camera.mjs';
import {birdAt,branch,fps,frames,preyAt,splashes} from './timeline.mjs';

const habitat='mangrove-dappled';
const shared={hideDefaultPerch:true,cinematicWater:true};
const below={...shared,waterView:'below',fog:.084,background:'#367782',
  palette:{terrain:['#2b5352','#658c7d','#3c6b63']}};
const above={...shared,fog:.055};
const barkEnd=branch.at(branch.length).center.toArray();
const profile=environmentLight(habitat);
const color=getEnvironment(habitat).background;

function FilmTitle({time,width}){
  const opacity=flightWindow(time,.25,.9,2.71,3.66);
  if(opacity===0)return null;
  const pixels=width/1080;
  return <AbsoluteFill style={{opacity,justifyContent:'flex-end',padding:`0 ${84*pixels}px ${314*pixels}px`,
    background:'linear-gradient(180deg, transparent 60%, rgba(13,32,34,.64) 100%)',
    color:'#fff1cb',textShadow:'0 2px 18px #172924'}}>
    <div style={{fontFamily:'Georgia,serif',fontSize:108*pixels,lineHeight:1.03}}>Bói cá</div>
    <div style={{fontFamily:'Arial,sans-serif',fontSize:35*pixels,marginTop:16*pixels,letterSpacing:1.8*pixels}}>
      Một cú lao qua mặt nước
    </div>
  </AbsoluteFill>;
}

function DirectorsCut({clean=false}){
  const frame=useCurrentFrame(),{width,height}=useVideoConfig();
  const time=frame/fps;
  const bird=birdAt(time),prey=preyAt(time,bird);
  const view=cameraAt(time,bird,prey);
  const underwater=view.position[1]<0;
  return <AbsoluteFill style={{backgroundColor:color}}>
    <ShowcaseCanvas width={width} height={height} view={view}
      lightProfile={waterCameraLight(profile,view.position[1])} background={underwater?'#3b737a':color}>
      <Environment id={habitat} frame={frame} fps={fps} options={underwater?below:above}/>
      <Branch surface={branch} color="#92704a" detail={67}/>
      <mesh position={barkEnd}><sphereGeometry args={[branch.radius*.99,24,16]}/>
        <meshToonMaterial color="#785a3f"/></mesh>
      <RuntimeCharacter sample={bird}/>
      {prey.size>.001&&<group position={prey.center} scale={prey.size}><RuntimeCharacter sample={prey.fish}/></group>}
      {underwater&&<WaterCaustics position={[1.35,-1.47,-.25]} time={time}/>}
      <ContactWater events={splashes} time={time}/>
    </ShowcaseCanvas>
    {!clean&&<FilmTitle time={time} width={width}/>}
  </AbsoluteFill>;
}
const {width,height}=getProductionProfile('shorts');
const props={fps,durationInFrames:frames,component:DirectorsCut};
registerRoot(()=> <>
  <Composition {...props} id="BoiDirectorsCut" width={width} height={height}/>
  <Composition {...props} id="BoiCleanReview" width={540} height={960} defaultProps={{clean:true}}/>
</>);
