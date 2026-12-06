import React,{useMemo} from 'react';
import {AbsoluteFill,Composition,useVideoConfig} from 'remotion';
import {registerRoot} from 'remotion';
import {ShowcaseCanvas} from '../../../../runtime/art/showcase.jsx';
import {headParts,headSdf} from './model.mjs';

const background='#dfe6d2';
const views={
  side:{target:[.02,-.04,0],position:[.02,-.04,4.7],fov:30},
  threeQuarter:{target:[.02,-.04,0],position:[2.62,.86,3.6],fov:32},
};

function SdfHead({mask,cell}){
  const geometry=useMemo(()=>headSdf(cell),[cell]);
  return <mesh geometry={geometry} dispose={null}>
    {mask?<meshBasicMaterial color="#ffffff" fog={false}/>:<meshStandardMaterial vertexColors roughness={.62}/>}
  </mesh>;
}

function PartsHead({mask}){
  const parts=useMemo(headParts,[]);
  const material=mask
    ?<meshBasicMaterial color="#ffffff" fog={false}/>
    :<meshStandardMaterial vertexColors roughness={.62}/>;
  return <group>
    {Object.values(parts).map((geometry,index)=><mesh key={index} geometry={geometry} dispose={null}>{material}</mesh>)}
  </group>;
}

function Lab({Head,view,mask,cell}){
  const {width,height}=useVideoConfig();
  return <AbsoluteFill style={{backgroundColor:mask?'#000000':background}}>
    <ShowcaseCanvas width={width} height={height} view={view} background={mask?'#000000':background}>
      <Head mask={mask} cell={cell}/>
    </ShowcaseCanvas>
  </AbsoluteFill>;
}

const entry=(id,Head,view,mask,cell)=><Composition key={id} id={id} component={()=> <Lab Head={Head} view={view} mask={mask} cell={cell}/>}
  width={1080} height={1920} fps={24} durationInFrames={1}/>;

registerRoot(()=> <>
  {entry('HeadSdfSide',SdfHead,views.side,false,.02)}
  {entry('HeadSdfFineSide',SdfHead,views.side,false,.008)}
  {entry('HeadPartsSide',PartsHead,views.side,false)}
  {entry('HeadSdfMask',SdfHead,views.side,true,.02)}
  {entry('HeadSdfFineMask',SdfHead,views.side,true,.008)}
  {entry('HeadPartsMask',PartsHead,views.side,true)}
  {entry('HeadSdfThreeQuarter',SdfHead,views.threeQuarter,false,.02)}
  {entry('HeadSdfFineThreeQuarter',SdfHead,views.threeQuarter,false,.008)}
  {entry('HeadPartsThreeQuarter',PartsHead,views.threeQuarter,false)}
</>);
