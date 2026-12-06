import React from 'react';
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame,useVideoConfig} from 'remotion';
import {Character,ShowcaseCanvas,getLightingPreset,storyCameras} from '../../runtime/index.jsx';

const finish=getLightingPreset('macro-educational');
function Figure({kind,frame,width,height}){
  const fish=kind==='archer';
  const phase=Math.min(1,frame/119);
  const view=storyCameras.orbit({target:fish?[-.12,.18,0]:[0,.16,0],
    radius:fish?5.33:1.72,height:fish?.7:.37,from:-.34,to:.87,progress:phase,fov:fish?38:36});
  const frameTime=frame/24;
  return <ShowcaseCanvas view={view} width={width} height={height} background={fish?'#6c9591':'#88976e'} lightProfile={finish}>
    <Character id={kind} behavior={fish?'watch':'alert'} frame={frame}
      params={fish?{position:[0,0,0],pitch:.06,effort:.42,target:[1,1,0],clock:frameTime}:
        {position:[0,0,0],alert:.46,clock:frameTime}}/>
    <mesh position={[0,fish?-.49:0,0]} rotation={[-Math.PI/2,0,0]} receiveShadow>
      <planeGeometry args={[9,9]}/><meshToonMaterial color={fish?'#4a7770':'#687f56'}/>
    </mesh>
  </ShowcaseCanvas>;
}
function Characters(){
  const frame=useCurrentFrame(),{width,height}=useVideoConfig();
  const first=Math.round(width*.57);
  return <AbsoluteFill style={{display:'flex',flexDirection:'row',background:'#213a35',fontFamily:'Arial',color:'#fff2ce'}}>
    <div style={{position:'relative',width:first,height}}>
      <Figure kind="archer" width={first} height={height} frame={frame}/>
      <div style={{position:'absolute',left:36,bottom:32,fontSize:37,fontWeight:700}}>Cá Cung
        <div style={{fontSize:21,fontWeight:400,marginTop:7}}>Toxotes jaculatrix</div>
      </div>
    </div>
    <div style={{position:'relative',width:width-first,height}}>
      <Figure kind="leafFly" width={width-first} height={height} frame={frame}/>
      <div style={{position:'absolute',left:31,bottom:32,fontSize:37,fontWeight:700}}>Ruồi Lá
        <div style={{fontSize:21,fontWeight:400,marginTop:7}}>Diptera · chi tiết phóng đại</div>
      </div>
    </div>
  </AbsoluteFill>;
}
registerRoot(()=> <Composition id="CharactersShowcase" component={Characters}
  width={1440} height={900} fps={24} durationInFrames={120}/>);
