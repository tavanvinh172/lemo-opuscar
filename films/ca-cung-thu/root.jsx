import React from 'react';
import {registerRoot} from 'remotion';
import {Quaternion,Vector3} from 'three';
import {FilmComposition,CanopyLeaf,ExplanatoryGraphics,makeProjection,GuideLine,SectionPlane,
  TargetHighlight,VisualTag,BeatStrip} from '../../framework/lemo-animation/runtime/index.jsx';
import {scene,seconds,fps,captions,jetPoint} from './timeline.mjs';

const up=new Vector3(0,1,0);
const leafColors=['#2d6b46','#c5ba68'];
const matteWater='#b0e5db';
function StreamSegment({a,b,width}){
  const start=new Vector3(...a),end=new Vector3(...b);
  const ray=end.clone().sub(start);
  const length=ray.length();
  if(length<.0001)return null;
  return <mesh position={start.lerp(end,.5).toArray()} quaternion={new Quaternion().setFromUnitVectors(up,ray.normalize()).toArray()} renderOrder={8}>
    <cylinderGeometry args={[width*.63,width,length,9]}/>
    <meshBasicMaterial color={matteWater} transparent opacity={.79} depthWrite={false}/>
  </mesh>;
}

function Spray({interactions:q}){
  if(!q.jetVisible)return null;
  const start=Math.max(0,q.release-.67),end=q.release;
  const headSize=.027+.035*smoothPulse(q.release);
  return <>
    {Array.from({length:9},(_,i)=>{
      const a=start+(end-start)*i/9,b=start+(end-start)*(i+1)/9;
      return <StreamSegment key={i} a={jetPoint(q.launch,q.impact,a)} b={jetPoint(q.launch,q.impact,b)}
        width={.017+i*.0023}/>;
    })}
    <mesh position={q.tip} scale={[headSize*.9,headSize*1.28,headSize]} renderOrder={9}>
      <sphereGeometry args={[1,18,12]}/><meshBasicMaterial color="#e0f4d2"/>
    </mesh>
    {q.leafKick>0&&Array.from({length:9},(_,i)=>{
      const age=Math.max(0,q.t-27.15),angle=i*2.39996,r=age*(.41+i*.064);
      return <mesh key={i} position={[q.impact[0]+Math.cos(angle)*r,q.impact[1]+Math.sin(angle)*r-age*age*.62,
        q.impact[2]+.25*Math.sin(i)*age]} scale={.015*(1-age*.47)} renderOrder={9}>
        <sphereGeometry args={[1,11,8]}/><meshBasicMaterial color="#e2efd1"/>
      </mesh>;
    })}
  </>;
}
const smoothPulse=x=>x*x*(3-2*x);

function LandingRipple({interactions:q}){
  const t=q.t-q.waterAt;
  if(t<0||t>3.0)return null;
  return [0,.32,.64].map(delay=>{
    const age=t-delay;
    if(age<0)return null;
    const radius=.055+age*.28;
    return <mesh key={delay} position={[q.landing[0],.021,q.landing[2]]} rotation={[-Math.PI/2,0,0]} renderOrder={12}>
      <ringGeometry args={[Math.max(.008,radius-.022),radius,54]}/>
      <meshBasicMaterial color="#e1f2d6" transparent opacity={Math.max(0,.78-age*.26)} depthWrite={false}/>
    </mesh>;
  });
}

function HabitatAction({interactions:q}){
  const y=1.401+(q.focus[1]-1.53);
  return <>
    <CanopyLeaf position={[1.51,y,-.015]} scale={[1.09,1,.59]} rotation={[-Math.PI/2+q.leafKick*.13,0,Math.PI/2]}
      shape="broad" palette={leafColors}/>
    <Spray interactions={q}/>
    <LandingRipple interactions={q}/>
  </>;
}

function ScienceLayer({interactions:q,frame,width,height,profile,view}){
  const project=makeProjection(view,width,height);
  const prey=project(q.flyPosition),mouth=project(q.fishMouth);
  if(q.time<3)return null;
  if(q.time>=10.7&&q.time<16.9){
    const from=[mouth[0]-27,mouth[1]-55];
    const length=Math.hypot(prey[0]-from[0],prey[1]-from[1]);
    const to=from.map((value,i)=>Math.round(value+(prey[i]-value)*Math.min(1,222/Math.max(1,length))));
    return <ExplanatoryGraphics key={frame} width={width} height={height}>
      <GuideLine from={from} to={to} dashed/>
    </ExplanatoryGraphics>;
  }
  if(q.time>=24&&q.time<30.6){
    const left=project([-2.1,0,.24]),right=project([2.8,0,.24]);
    return <>
      <VisualTag profile={profile}>Tia nước · minh họa chậm</VisualTag>
      <ExplanatoryGraphics key={frame} width={width} height={height}>
        <SectionPlane from={[58,left[1]]} to={[width-112,right[1]]}/>
        {q.t<27.2&&<TargetHighlight at={prey} radius={56}/>}
        {q.release>.27&&q.release<.92&&<GuideLine from={[mouth[0]+20,mouth[1]-15]}
          to={project(jetPoint(q.launch,q.impact,Math.min(1,q.release+.1)))} color="#a0dbd1" dashed/>}
      </ExplanatoryGraphics>
    </>;
  }
  if(q.time>=45.9&&q.time<47.3)return <BeatStrip profile={profile} items={['Nhìn','Bắn','Đón']} active={2}/>;
  return null;
}

const production={
  profile:'shorts',frames:seconds*fps,narration:false,
  scenes:[{...scene,Props:HabitatAction,Graphics:ScienceLayer}],
  titles:[{start:14,end:70,eyebrow:'CÁ CUNG',content:<>Cú bắn<br/>từ dưới nước</>,
    style:{fontSize:87,transform:'translateY(40px)'}}],
  captions:captions.map(cue=>cue.start<42*fps?cue:{...cue,end:Math.min(cue.end,1100)}),
  audio:[{id:'water',kind:'ambience',file:'tide.wav',volume:.93}],
};
registerRoot(()=> <>
  <FilmComposition id="CaCungThu" production={production}/>
  <FilmComposition id="CaCungThuClean" production={production} defaultProps={{clean:true}}/>
</>);
