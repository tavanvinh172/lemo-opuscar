import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig} from 'remotion';
import {Vector3} from 'three';
import {ShowcaseCanvas} from '../../framework/lemo-animation/runtime/index.jsx';
import {Mo} from './character.jsx';
import {Habitat, FoodOffer, propLocations} from './habitat.jsx';
import {SkinFilm} from './shed.jsx';
import {drinkRippleTimes, scenePerformance, shedding, waterCenter} from './film-motion.mjs';
import {shotView, v, view} from './film-camera.mjs';
import {bone} from './motion.mjs';
import {ease} from '../../framework/lemo-animation/runtime/characters/corn-snake/model.mjs';
import cut from './cut.json';

const daylight = {key:new Vector3(-.61,.73,.56).normalize(),fill:'#f1dcc3',keyColor:'#fff0cf',
  ambient:1.12,keyIntensity:2.04,rimIntensity:.36,rimColor:'#c3dec5'};
const dark = {key:new Vector3(-.75,.61,.52).normalize(),fill:'#adc0e5',keyColor:'#b3c7e9',
  ambient:.54,keyIntensity:1.12,rimColor:'#edba79',rimIntensity:.22};
const warm = {...daylight,keyColor:'#fff3d8',fill:'#e8e3cc',rimIntensity:.50,rimColor:'#f5dfb4'};
const finalSkin = shedding(1);
const INK='#173128';
const CREAM='#fff4d5';
const family='Arial, sans-serif';
const shape='polygon(100% 0,100% 100%,62% 95%,36% 78%,12% 64%,1% 56%,5% 50%,36% 60%,11% 38%,15% 29%,21% 29%,48% 46%,34% 23%,39% 13%,44% 12%,62% 39%,65% 21%,70% 16%,77% 20%,85% 43%)';

export function frameContext(frame) {
  const shot=cut.shots.find(s=>frame>=s.start&&frame<s.end) ?? cut.shots.at(-1);
  const scene=cut.scenes[shot.scene];
  const t=Math.min(1,Math.max(0,(frame-scene.start)/(scene.end-scene.start-1)));
  const p=Math.min(1,Math.max(0,(frame-shot.start)/(shot.end-shot.start-1)));
  return {shot,scene,t,p,state:scenePerformance(shot.scene,t)};
}

function WaterRipples({t,pose}) {
  const point=bone(pose,0).center;
  return drinkRippleTimes.flatMap(at=>{
    const age=(t-at)/.173;
    if(age<=0 || age>=1)return [];
    return [{radius:.020+.155*age,opacity:.49*(1-age)**1.34,x:point.x-waterCenter[0],z:point.z-waterCenter[2]}];
  });
}

function Shadow({strength,t,intro=false}) {
  return <div style={{position:'absolute',width:630,height:690,top:intro?330:190,right:-133,
    transform:'rotate('+(-16+13*t)+'deg) translateX('+((1-strength)*345)+'px)',
    filter:'blur(17px)',pointerEvents:'none',opacity:.30*strength,mixBlendMode:'multiply'}}>
    <div style={{width:'100%',height:'100%',clipPath:shape,background:'#162824'}}/>
  </div>;
}

const pillStyle={padding:'11px 20px',borderRadius:8,font:'700 37px '+family,color:CREAM,background:'#203c34e8'};
function Label({children,top=193,left=74,style={}}) {
  return <div style={{position:'absolute',top,left,...pillStyle,...style}}>{children}</div>;
}
function Captions({frame}) {
  const cue=cut.captions.find(row=>frame>=row.start && frame<row.end);
  if(!cue)return null;
  return <div style={{position:'absolute',bottom:281,left:72,width:800,display:'flex',justifyContent:'flex-start',
    font:'700 53px/1.18 '+family,color:'#fff7df',letterSpacing:'-.018em'}}>
    <span style={{background:'#142822ec',borderLeft:'7px solid #d2ad70',maxWidth:'100%',
      padding:'16px 22px 17px',borderRadius:8,boxShadow:'0 9px 40px #17252136'}}>{cue.text}</span>
  </div>;
}

function EyeDiagram({phase}) {
  const lift=14+30*ease(phase*1.56);
  return <div style={{position:'absolute',left:75,top:215,width:809,borderRadius:22,background:'#1c3a31ed',
    border:'2px solid #e1ce926a',color:CREAM,padding:'33px 34px 22px',boxSizing:'border-box'}}>
    <div style={{font:'700 44px '+family}}>Vì sao mắt xanh đục?</div>
    <svg viewBox="0 0 735 295" width="735" height="295" style={{display:'block',marginTop:6}}>
      <defs><linearGradient id="fluid" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#769fac" stopOpacity=".38"/><stop offset="1" stopColor="#d1e4d8" stopOpacity=".66"/>
      </linearGradient></defs>
      <path d="M232 241 Q199 162 250 99 Q335 14 450 76 Q503 107 525 171 Q469 268 360 279 Q269 280 232 241Z" fill="#725c48"/>
      <path d="M263 104 Q344 31 451 83 Q488 103 500 146 Q408 116 370 171 Q283 184 263 104Z" fill="#c68d65"/>
      <ellipse cx="399" cy="144" rx="43" ry="54" transform="rotate(28 399 144)" fill="#273534"/>
      <path d={'M237 93 Q348 '+(26-lift)+' 475 61 L510 101 Q354 37 246 122 Z'} fill="url(#fluid)"/>
      <path d="M245 117 Q353 40 510 102" fill="none" stroke="#e9c19b" strokeWidth="5" strokeLinecap="round"/>
      <path d={'M236 94 Q350 '+(24-lift)+' 495 64'} fill="none" stroke="#c9e1de" strokeWidth="5" strokeLinecap="round"/>
      <path d="M83 64 L173 64 L238 83 M602 81 L549 81 L483 79 M626 211 L572 211 L495 128" stroke="#c6dbc9" strokeWidth="2" fill="none"/>
      <g fill="#faf1d5" fontFamily={family} fontSize="25" fontWeight="bold">
        <text x="8" y="53">Vảy cũ</text><text x="559" y="65">Lớp dịch</text><text x="571" y="240">Vảy mới</text>
      </g>
    </svg>
  </div>;
}

function StoryGraphics({index,beat,t,p}) {
  if(index===0) return <Shadow strength={ease((t-.23)/.29)*(1-.30*ease((t-.74)/.26))} t={t} intro/>;
  if(index===2 && beat===2)return <>
    <Label top={270} left={77} style={{background:'#325965'}}>Đầu mát · 20–24 °C</Label>
    <Label top={391} left={400} style={{background:'#89563c'}}>Vùng sưởi · 28–30 °C</Label>
    <svg width="1080" height="1920" style={{position:'absolute'}}>
      <path d="M214 349 L214 492 L330 681 M629 466 L634 562 L738 695" fill="none" stroke="#fceac9" strokeWidth="3"/>
      <circle cx="330" cy="681" r="7" fill="#c6e2e1"/><circle cx="738" cy="695" r="7" fill="#ffc994"/>
    </svg>
  </>;
  if(index===4 && beat===0)return <Shadow strength={Math.sin(Math.PI*p)*.86} t={p}/>;
  if(index===7 && beat===0)return <Label>Vài tuần sau</Label>;
  if(index===8 && beat===1)return <EyeDiagram phase={p}/>;
  if(index===8)return <Shadow strength={(index===8&&beat===2)?1-ease(p):ease(t/.28)} t={t}/>;
  if(index===9&&beat===0)return <Label>Hộp trú ẩm</Label>;
  if(index===9&&beat===1&&p<.49)return <Label>Vài ngày sau</Label>;
  return null;
}

function Film({clean=false}) {
  const frame=useCurrentFrame(),{width,height}=useVideoConfig();
  const {shot,t,p,state}=frameContext(frame);
  const index=shot.scene;
  const camera=shotView(index,shot.beat,t,p,state);
  const ripples=index===3 ? WaterRipples({t,pose:state.pose}) : undefined;
  const roomLight=state.night?dark:(index===9&&shot.beat>=1?warm:daylight);
  const foodPosition=index===2?[1.27,.009,.42]:[.65,.009,-.26];
  return <AbsoluteFill style={{background:'#807d61'}}>
    <ShowcaseCanvas width={width} height={height} view={camera} orthographic
      background={state.night?'#263747':'#aaa58a'} lightProfile={roomLight}>
      <Habitat stage={state.stage} night={state.night} open={state.open} foreground={!state.noforeground}
        ripples={ripples} sand={state.sand} production/>
      {state.food && <FoodOffer position={foodPosition}/>}
      <Mo pose={state.pose} option="B02" cloud={state.cloud} worn={state.worn??(state.shedTrueTime===undefined?state.cloud:.88)} peeled={state.peeled}/>
      {state.peeled!==undefined && <SkinFilm pose={state.pose} amount={state.peeled} t={state.shedTrueTime}/>}
      {index===10 && <SkinFilm pose={finalSkin.pose} amount={1} t={1}/>}
    </ShowcaseCanvas>
    {!clean && <>
      <div style={{position:'absolute',inset:0,background:'linear-gradient(180deg,#1c272d18,transparent 27%,transparent 65%,#1a24233c)'}}/>
      <StoryGraphics index={index} beat={shot.beat} t={t} p={p}/>
      <Captions frame={frame}/>
    </>}
  </AbsoluteFill>;
}

function Poster() {
  const {width,height}=useVideoConfig();
  const {pose}=scenePerformance(0,.62);
  const f=bone(pose,.047);
  const camera=view(f.center.clone().add(v(.04,.12,.023)),v(.36,.20,.69),.99);
  return <AbsoluteFill>
    <ShowcaseCanvas width={width} height={height} orthographic view={camera} background="#728476" lightProfile={daylight}>
      <Habitat stage={7} foreground={false} production/><Mo pose={pose} option="B02" cloud={1} worn={.83}/>
    </ShowcaseCanvas>
    <AbsoluteFill style={{background:'linear-gradient(180deg,#152a23b8 0%,transparent 39%,transparent 54%,#163029f2 88%)'}}>
      <div style={{position:'absolute',top:155,left:82,font:'700 34px '+family,letterSpacing:4,color:'#ffdfad'}}>RẮN NGÔ</div>
      <div style={{position:'absolute',bottom:298,left:71,right:96,font:'bold 112px/1.02 Georgia, serif',color:CREAM}}>
        Vì sao mắt<br/>hóa xanh đục?
      </div>
    </AbsoluteFill>
  </AbsoluteFill>;
}

function Root() {
  const shared={fps:cut.fps,width:1080,height:1920};
  return <>
    <Composition id="DoiMatMauSuong" component={Film} durationInFrames={cut.frames} {...shared}/>
    <Composition id="Clean" component={Film} defaultProps={{clean:true}} durationInFrames={cut.frames} {...shared}/>
    <Composition id="Poster" component={Poster} durationInFrames={1} {...shared}/>
  </>;
}
registerRoot(Root);
