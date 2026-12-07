import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig} from 'remotion';
import {Vector3} from 'three';
import {ShowcaseCanvas} from '../../framework/lemo-animation/runtime/index.jsx';
import {Mo, Shed} from './character.jsx';
import {looks} from './model.mjs';
import {Habitat} from './habitat.jsx';
import {bone, cuts, FPS, previewState, sheetPose, showcasePose, waterStill} from './motion.mjs';

const warmKey = new Vector3(-.61,.73,.56).normalize();
const day = {key: warmKey, fill:'#f1dcc3', keyColor:'#fff0cf', ambient:1.12, keyIntensity:2.04, rimIntensity:.36, rimColor:'#c3dec5'};
const night = {key:new Vector3(-.75,.61,.52).normalize(), fill:'#adc0e5', keyColor:'#b3c7e9', ambient:.54, keyIntensity:1.12, rimColor:'#edba79', rimIntensity:.22};
const studio = {...day, ambient:1.21, keyIntensity:1.61, fill:'#e4f0de'};
const V = (x,y,z) => new Vector3(x,y,z);
const ortho = (target, offset, vertical, up) => ({
  target:target.toArray(), position:target.clone().add(offset).toArray(), vertical, up,
});
const steel = '#344a42';
const paper = '#eee6d5';
const serif = 'Georgia, Times New Roman, serif';
const sans = 'Arial, sans-serif';

function Stage({width, height, view, isNight, studioLight, children}) {
  return <ShowcaseCanvas width={width} height={height} view={view} orthographic
    background={studioLight?'#40534b':isNight?'#273548':'#a9a38a'}
    lightProfile={studioLight?studio:isNight?night:day}>{children}</ShowcaseCanvas>;
}

const frameNearPeel = (t) => t < 282 / FPS;

function motionView(action, pose, t, amount) {
  const head = bone(pose,.043);
  if (action === 'inspect') {
    const target = head.center.clone().add(V(-.105,.02,0));
    return ortho(target, V(.42,.14,.44), .76);
  }
  if (action === 'climb') {
    const target = V(head.center.x*.72 + .01, .44 + head.center.y*.30, -.14);
    return ortho(target,V(-.18,.33,.98),3.45);
  }
  if (action === 'coil') return ortho(V(1.02,.045,.31),V(.09,1.08,.49),2.60);
  if (action === 'shed') {
    const near = frameNearPeel(t);
    const target = V(near ? -.055 + head.center.x*.23 : .13, .063, near ? .49 : .51 - .24 * amount);
    return ortho(target,near?V(.04,.30,.38):V(-.05,1.05,.45),near?2.02:5.45);
  }
  return ortho(V(head.center.x-.97,.015,.36),V(.09 + .034*t,.95,.57),4.40);
}

function Motion() {
  const frame = useCurrentFrame(), {width,height} = useVideoConfig();
  const {action,pose,peeled} = previewState(frame);
  const t = frame / FPS;
  const view = motionView(action,pose,t,peeled);
  return <AbsoluteFill><Stage width={width} height={height} view={view}>
    <Habitat stage={action==='crawl'||action==='inspect'?5:7} foreground={false}/>
    <Mo pose={pose} option="A" peeled={peeled}/>
    {action==='shed' && <Shed pose={pose} amount={peeled} seconds={t}/>}
  </Stage></AbsoluteFill>;
}

function Legend({width,title,subtitle,mark}) {
  return <div style={{width,display:'flex',alignItems:'flex-end',justifyContent:'space-between',padding:'24px 32px 21px',
    boxSizing:'border-box',color:steel}}>
    <div><div style={{font:'bold 46px '+serif,lineHeight:1}}>{title}</div>
      <div style={{font:'20px '+sans,marginTop:10}}>{subtitle}</div></div>
    <div style={{font:'bold 18px '+sans,letterSpacing:'.08em',paddingBottom:6}}>{mark}</div>
  </div>;
}

const head = bone(sheetPose,.047);
const snout = bone(sheetPose,.013).center;
const eye = head.center.clone().add(V(.044,.031,.060).applyQuaternion(head.rotation));
const front = head.forward.clone();
const side = head.side.clone();
const wide = V(.18,.02,.15);
const viewList = [
  ['Chính diện', ortho(head.center.clone().add(V(-.11,-.008,0)),front.clone().multiplyScalar(2).add(V(0,.37,0)),.73)],
  ['Nghiêng', ortho(head.center.clone().lerp(snout,.10).addScaledVector(front,-.23),side.clone().multiplyScalar(1.78).add(V(0,.25,0)),.96)],
  ['Ba phần tư', ortho(wide,V(1.11,1.74,3.65),2.90)],
  ['Từ trên xuống', ortho(V(.14,0,.15),V(0,4,0),2.69,[0,0,-1])],
  ['Cận mắt', ortho(eye.clone().addScaledVector(front,-.015),side.clone().multiplyScalar(.72).add(V(.183,.11,0)),.32)],
];
function CharacterBoard({option}) {
  const {width} = useVideoConfig();
  const cellW = 352, cellH=334;
  return <AbsoluteFill style={{background:paper,color:steel,fontFamily:sans}}>
    <Legend title={'Mơ · '+looks[option].name} subtitle="Rắn ngô  /  Pantherophis guttatus" mark={'PHƯƠNG ÁN '+option+'   ·   R01'} width={width}/>
    {[0,1].map(state => <div key={state} style={{padding:'0 32px',marginBottom:11}}>
      <div style={{fontWeight:700,fontSize:21,padding:'1px 0 8px'}}>{state?'Chuẩn bị lột xác':'Bình thường'}</div>
      <div style={{display:'flex',gap:10}}>
        {viewList.map(([name,view]) => <div key={name} style={{position:'relative',width:cellW,height:cellH}}>
          <Stage width={cellW} height={cellH} view={view} studioLight>
            <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.022,0]} receiveShadow>
              <planeGeometry args={[40,40]}/><meshStandardMaterial color="#637369" roughness={1}/>
            </mesh>
            <Mo pose={sheetPose} option={option} cloud={state}/>
          </Stage>
          <span style={{position:'absolute',bottom:12,left:13,background:'#f3e6cfe8',borderRadius:3,padding:'5px 10px',
            fontWeight:700,fontSize:17}}>{name}</span>
        </div>)}
      </div>
    </div>)}
    <div style={{position:'absolute',bottom:15,left:32,fontSize:16}}>Cùng pose, cùng máy, cùng ánh sáng ở hai trạng thái.</div>
  </AbsoluteFill>;
}

const envTiles = [
  {name:'Bể ban đầu · Ngày',stage:0,view:ortho(V(-.03,1.00,0),V(2.80,2.21,5.90),7.17)},
  {name:'Bể hoàn thiện · Ngày',stage:7,view:ortho(V(-.03,1.00,0),V(2.80,2.21,5.90),7.17)},
  {name:'Bể hoàn thiện · Đêm',stage:7,night:true,view:ortho(V(-.03,1.00,0),V(2.80,2.21,5.90),7.17)},
  {name:'Từ trên · Nắp mở',stage:7,open:.98,view:ortho(V(.03,.61,-.13),V(.48,4.21,2.90),6.97)},
];
function EnvironmentBoard() {
  const {width} = useVideoConfig();
  return <AbsoluteFill style={{background:paper,fontFamily:sans,color:steel}}>
    <Legend title="Chiếc bể bên cửa vòm" subtitle="Ánh sáng và bố trí trước / sau" mark="MÔI TRƯỜNG   ·   R01" width={width}/>
    <div style={{display:'flex',padding:'0 32px',gap:12}}>
      {envTiles.map(({name,stage,view,night:isNight,open}) => <div key={name}>
        <Stage width={438} height={625} view={view} isNight={isNight}>
          <Habitat stage={stage} night={isNight} open={open}/>
          {stage===7 && <Mo pose={showcasePose(isNight)} option="A"/>}
        </Stage>
        <div style={{paddingTop:12,fontSize:20,fontWeight:700}}>{name}</div>
      </div>)}
    </div>
    <div style={{fontSize:17,position:'absolute',bottom:19,left:32}}>
      Cửa vòm, tủ gỗ, bể men rêu, nắp lưới và ngàm đồng. Đạo cụ giữ vị trí khi chuyển ngày sang đêm.
    </div>
  </AbsoluteFill>;
}

function Poster() {
  const {width,height} = useVideoConfig();
  const target = eye.clone().add(V(-.06,.075,0));
  const view = ortho(target,front.clone().multiplyScalar(.55).addScaledVector(side,1.7).add(V(0,.38,0)),.91);
  return <AbsoluteFill><Stage width={width} height={height} view={view} studioLight>
    <mesh position={[0,-.031,0]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[20,20]}/>
      <meshStandardMaterial color="#4d5c4c" roughness={.96}/></mesh>
    <Mo pose={sheetPose} cloud={1}/>
  </Stage><AbsoluteFill style={{background:'linear-gradient(180deg, #182a248c 0%, transparent 40%, transparent 56%, #152821 92%)'}}>
    <div style={{position:'absolute',top:179,left:100,color:'#e4d4a9',font:'bold 31px '+sans,letterSpacing:4}}>RẮN NGÔ</div>
    <div style={{position:'absolute',bottom:313,left:86,right:118,color:'#fbebca',font:'bold 114px/1.03 '+serif}}>
      Vì sao mắt<br/>hóa xanh đục?
    </div>
  </AbsoluteFill></AbsoluteFill>;
}

const shotWides = ortho(V(.04,.65,0),V(2.2,2.2,5.5),8.50);
const storyboard = [
  {stage:7, pose:sheetPose, cloud:1, view:ortho(eye,V(.55,.13,.81),.38), mark:'shadow'},
  {stage:1, sample:102, view:ortho(V(.44,.40,.24),V(1.56,2.37,4.8),6.30)},
  {stage:2, night:true, pose:waterStill, view:ortho(V(.16,.54,0),V(1.36,.71,3.53),7.54), mark:'heat'},
  {stage:3, pose:waterStill, view:ortho(V(-1.24,.156,-.28),V(.16,.31,1.22),1.82)},
  {stage:4, sample:237, view:ortho(V(.74,.082,.05),V(-.27,1.23,.95),3.46)},
  {stage:5, sample:57, view:ortho(V(.66,.009,.43),V(.39,.24,.43),1.70)},
  {stage:6, sample:172},
  {stage:6, pose:sheetPose, cloud:1, view:ortho(eye,V(.54,.32,.62),.75)},
  {stage:6, pose:sheetPose, cloud:1, view:ortho(eye,V(.42,.15,.90),.54), mark:'shadow'},
  {stage:7, sample:276},
  {stage:7, pose:showcasePose(false), view:shotWides},
];
function StoryboardStills() {
  const {width,height} = useVideoConfig();
  const shot = storyboard[useCurrentFrame()];
  const state = shot.sample===undefined ? {pose:shot.pose} : previewState(shot.sample);
  const {pose,peeled} = state;
  const view = shot.view ?? motionView(state.action,pose,shot.sample/FPS,peeled);
  return <AbsoluteFill>
    <Stage width={width} height={height} view={view} isNight={shot.night}>
      <Habitat stage={shot.stage} night={shot.night} foreground={false}/>
      <Mo pose={pose} cloud={shot.cloud ?? 0} peeled={peeled}/>
      {peeled && <Shed pose={pose} amount={peeled} seconds={shot.sample/FPS}/>}
    </Stage>
    {shot.mark==='shadow' && <div style={{position:'absolute',right:-30,top:130,width:240,height:310,
      opacity:.36,filter:'blur(14px)',background:'#1d2527',
      clipPath:'polygon(100% 0,100% 100%,60% 95%,36% 76%,12% 62%,3% 54%,8% 46%,38% 57%,14% 36%,20% 25%,48% 44%,37% 20%,42% 12%,62% 41%,66% 24%,73% 18%,84% 46%)'}}/>}
    {shot.mark==='heat' && <div style={{position:'absolute',top:'31%',left:'9%',right:'9%',display:'flex',gap:14,
      justifyContent:'space-between',font:'bold 19px '+sans,color:'#f7e9cd'}}>
      <span style={{background:'#265a66',padding:'9px 13px'}}>Đầu mát 20–24 °C</span>
      <span style={{background:'#915132',padding:'9px 13px'}}>Vùng sưởi 28–30 °C</span>
    </div>}
  </AbsoluteFill>;
}

function Root() {
  return <>
    <Composition id="Motion" component={Motion} fps={FPS} durationInFrames={cuts.at(-1)} width={1080} height={1920}/>
    {Object.keys(looks).map(option => <Composition key={option} id={'Character-'+option} component={CharacterBoard}
      fps={FPS} durationInFrames={1} width={1854} height={912} defaultProps={{option}}/>)}
    <Composition id="Environment" component={EnvironmentBoard} fps={FPS} durationInFrames={1} width={1854} height={853}/>
    <Composition id="StoryboardStills" component={StoryboardStills} fps={FPS} durationInFrames={11} width={540} height={960}/>
    <Composition id="Poster" component={Poster} fps={FPS} durationInFrames={1} width={1080} height={1920}/>
  </>;
}
registerRoot(Root);
