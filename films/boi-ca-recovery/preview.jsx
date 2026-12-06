import React from 'react';
import {Composition,registerRoot,useCurrentFrame,useVideoConfig} from 'remotion';
import {Branch,ContactFoam,DropletField,Environment,RuntimeCharacter,ShowcaseCanvas,WaterRipples,
  environmentLight,getEnvironment,getProductionProfile} from '../../framework/lemo-animation/runtime/index.jsx';
import {mix,smooth} from '../../framework/lemo-animation/runtime/mesh.mjs';
import {birdAt,branch,fps,frames,preyAt,splashes} from './motion.mjs';

const oldEnvironment='mangrove-tide',newEnvironment='mangrove-dappled';
const waterViews=[
  {position:[1.45,2.27,7.50],target:[-1.15,.88,-.31],vertical:4.2},
  {position:[-.42,.32,7.6],target:[.05,.40,-.19],vertical:4.25},
  {position:[.84,-.71,5.7],target:[.78,-.74,.27],vertical:3.05},
];
const freezeAt=[.94,2.41,2.75];
const shared={hideDefaultPerch:true};
const waterSide={...shared,waterView:'below',fog:.10,background:'#367883',
  palette:{terrain:['#30594f','#719485','#476c61']}};
const bankSide={...shared,fog:.049};
const barkEnd=branch.at(branch.length).center.toArray();
function motionCamera(time,pose){
  if(time<2.25){
    const anticipation=smooth(1.28,2.24,time);
    return {position:[.87,2.52,6.5],target:[mix(-1.37,-.95,anticipation),
      mix(1.55,1.34,anticipation),-.28],vertical:mix(3.55,4.16,anticipation)};
  }
  if(time<3.65){
    const [x,y,z]=pose.position;
    if(time>=2.625&&time<2.9583)return {position:[x+.50,-.83,6.0],
      target:[x+.28,-.67,z+.03],vertical:3.32};
    return {position:[x+.56,.33,6.4],target:[x+mix(.34,-.13,smooth(2.82,3.47,time)),
      mix(y*.47,y*.75,smooth(2.75,3.55,time)),z-.16],vertical:3.95};
  }
  if(time<6.98){
    const [x,y,z]=pose.position;
    return {position:[x+.69,2.8,7.1],target:[x-.07,y-.03,z-.15],vertical:3.82};
  }
  const closer=smooth(7.23,8.39,time);
  return {position:[.38-.27*closer,2.23+.24*closer,5.6],target:[-1.17,1.65+.30*closer,-.24],
    vertical:mix(3.40,3.08,closer)};
}

function RecoveryPreview({art='B',legacy=false,comparison=false,cost=false}){
  const frame=useCurrentFrame(),{width,height}=useVideoConfig();
  const time=comparison?freezeAt[Math.floor(frame/2)]:cost?3.66+frame/fps:frame/fps;
  const sample=birdAt(time,{art,legacy}),prey=preyAt(time,sample);
  const environment=comparison?(frame%2?newEnvironment:oldEnvironment):newEnvironment;
  const view=comparison?waterViews[Math.floor(frame/2)]:motionCamera(time,sample.pose);
  const options=environment===newEnvironment?(view.position[1]<0?waterSide:bankSide):shared;
  const impacts=splashes.map((event,i)=>({x:event.center[0],z:event.center[2],at:event.time,strength:i===0?1:.66}));
  return <ShowcaseCanvas width={width} height={height} view={view} orthographic
    lightProfile={environmentLight(environment)} background={getEnvironment(environment).background}>
    <Environment id={environment} frame={time*fps} fps={fps} options={options}/>
    <Branch surface={branch} color="#92704a" detail={67}/>
    <mesh position={barkEnd}><sphereGeometry args={[branch.radius*.99,24,16]}/>
      <meshToonMaterial color="#785a3f"/></mesh>
    <RuntimeCharacter sample={sample}/>
    {!cost&&prey.scale>.001&&<group position={prey.center} scale={prey.scale}><RuntimeCharacter sample={prey.sample}/></group>}
    {!cost&&<WaterRipples events={impacts} time={time} size={9} lifetime={1.66} speed={.89} color="#9ed3c3"/>}
    {!cost&&splashes.filter(event=>time>=event.time).map(({time:at,center},i)=><React.Fragment key={at}>
      <ContactFoam origin={center} age={time-at} radius={i===0?.26:.20}/>
      <DropletField origin={center} age={time-at} seed={77+i} count={16} speed={i===0?1.93:1.33} spread={1.03}
        gravity={6.8} size={.025} color="#c0e4d7"/>
    </React.Fragment>)}
  </ShowcaseCanvas>;
}
const {width,height}=getProductionProfile('shorts');
const props={width,height,fps,component:RecoveryPreview};
registerRoot(()=> <>
  <Composition {...props} id="BoiMotion" durationInFrames={frames} defaultProps={{art:'B'}}/>
  <Composition {...props} id="BoiEnvironmentAB" durationInFrames={6} defaultProps={{comparison:true}}/>
  <Composition {...props} id="BoiCostLegacy" durationInFrames={36} defaultProps={{cost:true,legacy:true}}/>
  <Composition {...props} id="BoiCostRecovery" durationInFrames={36} defaultProps={{cost:true}}/>
</>);
