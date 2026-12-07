import React, {memo, useLayoutEffect, useMemo, useRef} from 'react';
import {CanvasTexture, Color, DoubleSide, LatheGeometry, Object3D, Shape, ShapeGeometry, SRGBColorSpace, Vector2} from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {Branch, CanopyLeaf, ErodedRock, Foliage, OrganicWood, ReliefTerrain} from '../../framework/lemo-animation/runtime/index.jsx';
import {Shelter} from '../../framework/lemo-animation/runtime/environments/assets/shelter.jsx';
import {branch, branchPoints, tank} from './motion.mjs';

const {halfWidth: X, halfDepth: Z, top: Y} = tank;
const palette = {metal: '#2f4942', wood: '#80533d', brass: '#c89b57', lightBrass: '#e5bd78'};
export const propLocations = {
  water: [-1.51, .006, -.50], coolHide: [-.92, .009, -.78], warmHide: [1.57, .009, -.65],
  humidity: [.23, .015, -.78], thermostat: [1.39, -.31, 1.122], heater: [1.38, 1.74, -.56],
};
const innerFloor = [4.26, 1.992];
const sandColors = ['#815742','#bd9270','#af7951'];
const planterShape = [[0,0],[.21,0],[.24,.035],[.30,.47],[.288,.49],[.255,.478],[.22,.09],[0,.09]];
const bowlShape = [[0,.015],[.26,.015],[.29,.03],[.36,.14],[.37,.168],[.358,.19],[.332,.186],[.314,.16],[.265,.085],[0,.082]];
const branchTips = [
  {points: [branchPoints[2],[-.04,.78,-.33],[-.27,1.02,-.47]], radii: [.064,.042,.013]},
  {points: [branchPoints[3],[.79,.97,-.13],[.96,.99,.08]], radii: [.065,.039,.014]},
  {points: [branchPoints[0],[-1.19,.082,-.31],[-1.39,.047,-.48]], radii: [.074,.070,.02]},
  {points: [branchPoints[4],[1.27,1.23,-.62],[1.39,1.25,-.65]], radii: [.094,.059,.022]},
];
const branchBark = ['#55331f','#976d49'];
const flat = () => 0;
const groundRelief = (x,z) => -.019 + .008 * Math.sin(x*11 + z*12) * Math.cos(x*6 - z*7);

function Rounded({size, position, rotation, color, radius = .025, map, roughness = .83, cast = true}) {
  const [w,h,d] = size;
  const g = useMemo(() => new RoundedBoxGeometry(w,h,d,2,Math.min(radius,w/3,h/3,d/3)), [w,h,d,radius]);
  return <mesh geometry={g} position={position} rotation={rotation} castShadow={cast} receiveShadow>
    <meshStandardMaterial color={color} roughness={roughness} map={map}/>
  </mesh>;
}

function lathe(shape) {
  return new LatheGeometry(shape.map(([x,y]) => new Vector2(x,y)), 72);
}

function woodMap() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d');
  const pixels = context.createImageData(256,256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const worm = Math.sin(x/72 + Math.sin(x*.012+y*.036)*.26);
    const grain = Math.sin(y*.52 + worm*4 + Math.sin(y*.1)*1.1);
    const bright = 214 + 12*grain + 9*Math.cos(y*.106+worm) + 6*Math.sin(x*2.991+y*1.76);
    const i = 4*(y*256+x);
    pixels.data.set([bright,bright*.91,bright*.82,255],i);
  }
  context.putImageData(pixels,0,0);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function archShape(w,h) {
  const r = w/2, sweep = h-r;
  const shape = new Shape();
  shape.moveTo(-r,0); shape.lineTo(r,0); shape.lineTo(r,sweep);
  shape.absarc(0,sweep,r,0,Math.PI,false); shape.lineTo(-r,0);
  return shape;
}

function archMap(night) {
  const c = document.createElement('canvas');
  c.width = 384; c.height = 512;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0,0,0,512);
  for (const [p,col] of (night ? [[0,'#192747'],[.52,'#526580'],[1,'#939389']] :
    [[0,'#8aabbf'],[.56,'#eee0ac'],[1,'#ece2a0']])) sky.addColorStop(p,col);
  g.fillStyle = sky;
  g.fillRect(0,0,384,512);
  g.fillStyle = night ? '#d4decc' : '#fff1c7';
  g.beginPath(); g.arc(night?255:260,night?144:192,night?26:48,0,Math.PI*2); g.fill();
  for (let layer=0;layer<4;layer++) {
    g.fillStyle = (night?['#434d61','#343e53','#253850','#243744']:['#c2cc9d','#aeb386','#879d76','#829360'])[layer];
    g.beginPath(); g.moveTo(0,512);
    for (let x=0;x<=384;x+=6) {
      const y = 307 + layer*48 + 36*Math.sin(x*.009+layer*.41) + 15*Math.sin(x*.022+layer*1.3);
      g.lineTo(x,y);
    }
    g.lineTo(384,512); g.fill();
  }
  const texture = new CanvasTexture(c);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function ArchWindow({night}) {
  const w = 1.59, h = 2.89;
  const {reveal, rim, view} = useMemo(() => {
    const outer = archShape(w+.21,h+.22);
    outer.holes.push(archShape(w,h+.04));
    const front = new ShapeGeometry(outer,48);
    const glass = new ShapeGeometry(archShape(w,h),48);
    const uv = glass.attributes.uv, p = glass.attributes.position;
    for (let i=0;i<uv.count;i++) uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h);
    return {reveal: new ShapeGeometry(archShape(w+.20,h+.22),48), rim: front, view: glass};
  },[]);
  const map = useMemo(() => archMap(night),[night]);
  return <group position={[-1.96,.51,-1.89]}>
    <mesh geometry={reveal}><meshStandardMaterial color="#756650" roughness={.94}/></mesh>
    <mesh geometry={view} position={[0,.036,.012]}><meshBasicMaterial map={map} toneMapped={false}/></mesh>
    <mesh geometry={rim} position={[0,0,.042]}><meshStandardMaterial color="#b9a17f" roughness={.72}/></mesh>
    <Rounded size={[.048,2.76,.048]} position={[0,1.417,.063]} color="#978164"/>
    <Rounded size={[w,.058,.048]} position={[0,1.58,.063]} color="#9e896c"/>
    <Rounded size={[1.93,.11,.31]} position={[0,-.029,.13]} color="#ad9474"/>
  </group>;
}

function Herbarium() {
  const map = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width=256; canvas.height=360;
    const g=canvas.getContext('2d');
    g.fillStyle='#d6c39c';g.fillRect(0,0,256,360);
    g.strokeStyle='#92896b';g.strokeRect(12,12,232,336);
    g.fillStyle='#4b6348';g.strokeStyle='#586b49';g.lineWidth=2.8;
    g.beginPath();g.moveTo(112,311);g.quadraticCurveTo(96,187,153,58);g.stroke();
    for(let i=0;i<11;i++) {
      const y=286-i*18,x=108+38*(i/11)**2,dir=i%2?1:-1;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dir*41,y-41,x+dir*(59-1.5*i),y-39);
      g.quadraticCurveTo(x+dir*28,y+3,x,y);g.fill();
    }
    const tx=new CanvasTexture(canvas);tx.colorSpace=SRGBColorSpace;
    return tx;
  },[]);
  return <group position={[1.78,2.36,-1.82]} rotation={[0,0,-.035]}>
    <Rounded size={[.69,.92,.075]} position={[0,0,0]} color="#72523d"/>
    <mesh position={[0,0,.043]}><planeGeometry args={[.60,.82]}/><meshBasicMaterial map={map}/></mesh>
  </group>;
}

const Room = memo(function Room({night}) {
  const map = useMemo(woodMap,[]);
  const planter = useMemo(() => lathe(planterShape),[]);
  return <>
    <mesh position={[0,1.72,-1.96]} receiveShadow>
      <planeGeometry args={[17,9]}/><meshStandardMaterial color={night?'#526366':'#a2a286'} roughness={.98}/>
    </mesh>
    <mesh position={[0,-1.34,0]} rotation={[-Math.PI/2,0,0]} receiveShadow>
      <planeGeometry args={[22,20]}/><meshStandardMaterial color="#726355" roughness={.94}/>
    </mesh>
    <Rounded size={[14,.17,.089]} position={[0,-1.25,-1.862]} color="#7b705c"/>
    <ArchWindow night={night}/><Herbarium/>
    <Rounded size={[5.36,.133,2.57]} position={[0,-.144,.014]} color="#a27051" map={map} radius={.057}/>
    <Rounded size={[5.18,1.02,2.45]} position={[0,-.713,-.024]} color="#784e3b" map={map} radius={.037}/>
    <Rounded size={[4.97,.12,2.27]} position={[0,-1.24,-.021]} color="#543f33" map={map}/>
    {[-1.687,0,1.687].map((x,i) => <group key={x}>
      <Rounded size={[1.60,.80,.045]} position={[x,-.674,1.218]} color={i===1?'#735040':'#8d5c43'} map={map}/>
      {i===1 && Array.from({length:19},(_,j) => <Rounded key={j} size={[.032,.69,.027]}
        position={[x-.72+j*.08,-.682,1.260]} radius={.013} color={j%3===0?'#a57960':'#8d6349'}/>)}
      <Rounded size={[.22,.029,.043]} position={[x,-.464,1.275]} radius={.014} color={palette.brass} roughness={.52}/>
    </group>)}
    <group position={[2.50,-.076,-.42]} scale={.71}>
      <mesh geometry={planter} castShadow><meshStandardMaterial color="#b08a68" roughness={.72}/></mesh>
      <Foliage position={[0,.44,0]} seed={76} scale={.83} shape="strap" density={1.9} wind={0}
        palette={['#394c33','#6c824c']} vary={.3}/>
    </group>
    <group position={[-2.43,-.074,.66]} rotation={[0,.18,0]}>
      <Rounded position={[0,.039,0]} size={[.42,.078,.43]} color="#664c46" radius={.018}/>
      <Rounded position={[0,.105,0]} size={[.36,.062,.33]} color="#b3a384" radius={.017}/>
      <Rounded position={[0,.139,0]} size={[.382,.02,.35]} color="#6e8066" radius={.004}/>
    </group>
  </>;
});

function Glass({size, position, rotation, tint = '#c1d8ca', opacity = .085}) {
  return <mesh position={position} rotation={rotation} renderOrder={7}>
    <planeGeometry args={size}/>
    <meshPhysicalMaterial color={tint} transparent opacity={opacity} roughness={.21} metalness={.0}
      side={DoubleSide} depthWrite={false}/>
  </mesh>;
}

function TankFrame({lid, open, foreground}) {
  return <>
    <Rounded size={[X*2+.15,.105,Z*2+.15]} position={[0,-.085,0]} radius={.04} color={palette.metal}/>
    <Rounded size={[X*2-.02,.025,Z*2-.02]} position={[0,-.039,0]} radius={.031} color="#766456"/>
    {[-X,X].flatMap(x => [-Z,Z].map(z => <Rounded key={x+':'+z} size={[.057,Y+.06,.06]}
      position={[x,Y/2,z]} radius={.013} color={palette.metal} cast={z < 0}/>))}
    {[-Z,Z].map(z => <Rounded key={z} size={[X*2+.073,.057,.06]} position={[0,Y,z]}
      radius={.020} color={palette.metal} cast={z < 0}/>)}
    {[-X,X].map(x => <Rounded key={x} size={[.058,.057,Z*2+.07]} position={[x,Y,0]}
      radius={.020} color={palette.metal}/>)}
    <Glass size={[X*2,Y]} position={[0,Y/2,-Z+.017]} opacity={.13}/>
    {foreground && <Glass size={[X*2,Y]} position={[0,Y/2,Z-.017]} opacity={.065}/>}
    {[-X,X].map(x => <Glass key={x} size={[Z*2,Y]} position={[x,Y/2,0]} rotation={[0,Math.PI/2,0]} opacity={.11}/>)}
    {lid && <Lid open={open}/>}
  </>;
}

const Lid = memo(function Lid({open}) {
  return <group position={[0,Y+.041,-Z]} rotation={[-open,0,0]}>
    {[-X,0,X].map(x => <Rounded key={x} size={[x===0?.031:.09,.050,Z*2+.09]} position={[x,0,Z]}
      radius={.016} color={palette.metal} cast={false}/>)}
    {[0,2*Z].map(z => <Rounded key={z} size={[X*2+.12,.052,.076]} position={[0,0,z]}
      radius={.016} color={palette.metal} cast={false}/>)}
    <Vent/>
    {[-1.66,1.66].map(x => <group key={x} position={[x,-.045,2*Z+.038]}>
      <Rounded size={[.129,.115,.053]} position={[0,0,0]} color="#b3864b" radius={.019}/>
      <Rounded size={[.087,.023,.040]} position={[0,-.018,.023]} color={palette.lightBrass} radius={.008}/>
    </group>)}
  </group>;
});

function Vent() {
  const ref = useRef();
  useLayoutEffect(() => {
    const dummy = new Object3D();
    for(let i=0;i<68;i++) {
      dummy.scale.set(.009,.009,2*Z-.08);
      dummy.position.set(-X+.06+i*(2*X-.12)/67,0,Z);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i,dummy.matrix);
    }
    for(let j=0;j<33;j++) {
      dummy.scale.set(2*X-.08,.009,.009);
      dummy.position.set(0,.004,.05+j*(2*Z-.1)/32);
      dummy.updateMatrix();
      ref.current.setMatrixAt(68+j,dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  },[]);
  return <instancedMesh ref={ref} args={[null,null,101]}>
    <boxGeometry args={[1,1,1]}/><meshStandardMaterial color="#718079" metalness={.16} roughness={.73}/>
  </instancedMesh>;
}

function WaterDish({ripples = []}) {
  const bowl = useMemo(() => lathe(bowlShape),[]);
  return <group position={propLocations.water}>
    <mesh geometry={bowl} castShadow receiveShadow><meshStandardMaterial color="#4c7c79" roughness={.47} metalness={.04}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.155,0]}>
      <circleGeometry args={[.315,72]}/><meshPhysicalMaterial color="#7ea5a0" roughness={.10} metalness={.32} clearcoat={.9}/>
    </mesh>
    <mesh position={[0,.142,0]} rotation={[Math.PI/2,0,0]}>
      <torusGeometry args={[.344,.011,9,72]}/><meshStandardMaterial color="#9daba0" roughness={.66}/>
    </mesh>
    <mesh position={[-.058,.157,.012]} scale={[1,.91,1]} rotation={[-Math.PI/2,0,-.65]}>
      <ringGeometry args={[.176,.183,60,1,.28,1.6]}/><meshBasicMaterial color="#d0e7d7" transparent opacity={.35} side={DoubleSide}/>
    </mesh>
    {ripples.map(({radius,opacity,x,z},i) => <mesh key={i} position={[x,.1575 + .0001*i,z]} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[Math.max(.002,radius-.0035),radius,50]}/>
      <meshBasicMaterial color="#daece1" transparent opacity={opacity} depthWrite={false}/>
    </mesh>)}

  </group>;
}

function Heater({night}) {
  const cone = useMemo(() => lathe([[.047,0],[.116,0],[.147,.062],[.320,.176],[.337,.20],[.33,.223],[.29,.217],[.11,.113],[.052,.070]]),[]);
  return <>
    <group position={propLocations.heater} rotation={[0,0,Math.PI]}>
      <mesh geometry={cone} castShadow><meshStandardMaterial color="#45564d" side={DoubleSide} roughness={.57}/></mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,.098,0]}><circleGeometry args={[.126,48]}/>
        <meshStandardMaterial color="#c3a486" emissive="#ffa23f" emissiveIntensity={night?.12:.24}/></mesh>
      {[.14,.22,.30].map((radius) => <mesh key={radius} rotation={[Math.PI/2,0,0]} position={[0,.217,0]}>
        <torusGeometry args={[radius,.006,6,48]}/><meshStandardMaterial color="#46574c"/>
      </mesh>)}
    </group>
    <group position={propLocations.thermostat}>
      <Rounded size={[.31,.235,.10]} position={[0,0,0]} color="#36403a" radius={.036}/>
      <Rounded size={[.192,.082,.016]} position={[-.014,.039,.056]} color="#6f9d84" radius={.012}/>
      <Rounded size={[.078,.009,.012]} position={[-.036,.044,.068]} color="#c4dfb2" radius={.003}/>
      <Rounded size={[.085,.018,.012]} position={[.021,-.053,.064]} color="#b69b58" radius={.005}/>
    </group>
    <OrganicWood points={[[1.50,-.32,1.12],[1.76,-.34,1.14],[2.23,-.23,1.04],[2.29,.29,.87],[2.27,1.28,-.42],[1.40,1.70,-.60]]}
      radii={[.013,.013,.013]} palette={['#33392f','#5c574c']} roughness={0}/>
  </>;
}

function HumidityBox() {
  return <group position={propLocations.humidity}>
    <Rounded size={[.53,.073,.404]} position={[0,.036,0]} color="#526641" radius={.04}/>
    <Rounded size={[.52,.202,.044]} position={[0,.134,-.199]} color="#6e7d51" radius={.028}/>
    {[-.245,.245].map(x => <Rounded key={x} size={[.067,.22,.397]} position={[x,.125,0]} color="#778758" radius={.028}/>)}
    <Foliage position={[.01,.055,.034]} seed={174} scale={.14} shape="strap" density={3} spread={1.8}
      wind={0} vary={.28} palette={['#414d27','#859047']}/>
    <Rounded size={[.56,.068,.44]} position={[0,.259,-.004]} rotation={[.092,0,0]} color="#8f9460" radius={.033}/>
  </group>;
}

const Bark = memo(function Bark() {
  return <>
    <Branch surface={branch} color="#9e744c" detail={97} bark={false}/>
    {branchTips.map(({points,radii},i) => <OrganicWood key={i} points={points} radii={radii} seed={29+i} palette={branchBark}/>)}
    {Array.from({length:7},(_,j) => {
      const points = Array.from({length:9},(_,i) => {
        const u = (i * .96 / 8) + .02;
        const {center,side,normal} = branch.at(branch.length*u);
        const a = j*.89 + .12*Math.sin(u*17+j);
        return center.addScaledVector(normal,.095*Math.cos(a)).addScaledVector(side,.095*Math.sin(a)).toArray();
      });
      return <OrganicWood key={j} points={points} radii={[.005,.004,.004,.003]}
        seed={87+j} palette={['#604128','#b08a5d']} roughness={.5}/>;
    })}
  </>;
});

export function substrateHeight(sand,x,z) {
  if (!sand?.lift) return 0;
  const q=((x-sand.x)/.43)**2+((z-sand.z)/.192)**2;
  return sand.lift * Math.max(0,1-q)**2;
}

function Chips({sand}) {
  const ref = useRef();
  useLayoutEffect(() => {
    const o = new Object3D(), color = new Color();
    let seed = 88401;
    const random = () => ((seed = (Math.imul(1664525,seed) + 1013904223) >>> 0) / 4294967296);
    for(let i=0;i<1180;i++) {
      const x=(random()-.5)*4.25,z=(random()-.5)*1.96;
      const bump = substrateHeight(sand,x,z);
      const shove = bump*.58*Math.sign(z-(sand?.z ?? 0));
      o.position.set(x,-.011+random()*.011+bump,z+shove);
      o.rotation.set(random()*.27+bump*3.3,random()*6.284,random()*.28);
      o.scale.set(.018+random()*.051,.006+random()*.012,.012+random()*.026);
      o.updateMatrix();
      ref.current.setMatrixAt(i,o.matrix);
      color.set(['#b99168','#bcaa80','#986b4a','#c3a179','#8b5f42','#a18261'][Math.floor(random()*6)]);
      ref.current.setColorAt(i,color);
    }
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  },[sand]);
  return <instancedMesh ref={ref} args={[null,null,1180]} receiveShadow>
    <icosahedronGeometry args={[1,0]}/><meshStandardMaterial roughness={.99}/>
  </instancedMesh>;
}

function TemperatureProbe({position}) {
  return <group position={position}>
    <Rounded size={[.18,.125,.041]} position={[0,.0,0]} color="#3f554a" radius={.016}/>
    <Rounded size={[.116,.055,.013]} position={[0,.008,.025]} color="#94b598" radius={.008}/>
    <Rounded size={[.078,.009,.008]} position={[.002,.013,.033]} color="#d2dfb0" radius={.004}/>
  </group>;
}

export function FoodOffer({position}) {
  const saucer=useMemo(()=>lathe([[0,0],[.168,0],[.195,.018],[.192,.031],[.164,.038],[.151,.017],[0,.017]]),[]);
  return <group position={position}>
    <mesh geometry={saucer} castShadow receiveShadow><meshStandardMaterial color="#9f9a7d" roughness={.85}/></mesh>
    <mesh position={[.018,.058,0]} scale={[.087,.040,.043]} castShadow>
      <sphereGeometry args={[1,24,16]}/><meshStandardMaterial color="#bf8f80" roughness={.77}/>
    </mesh>
    <mesh position={[.091,.057,.011]} scale={[.035,.029,.032]} castShadow>
      <sphereGeometry args={[1,20,14]}/><meshStandardMaterial color="#c39887" roughness={.77}/>
    </mesh>
    <OrganicWood points={[[-.064,.053,0],[-.132,.036,-.018],[-.144,.029,-.053],[-.119,.027,-.078]]}
      radii={[.009,.007,.005,.002]} palette={['#946f64','#c39784']} roughness={0}/>
  </group>;
}

export const Habitat = memo(function Habitat({stage=7, night=false, open=0, foreground=true, room=true, ripples, sand, production=false}) {
  const heightAt=useMemo(()=>sand?.lift ? (x,z)=>groundRelief(x,z)+substrateHeight(sand,x,z):groundRelief,[sand]);
  return <>
    {room && <Room night={night}/>}
    <TankFrame lid={stage>=1} open={open} foreground={foreground}/>
    {stage>=5 ? <><ReliefTerrain bounds={innerFloor} heightAt={heightAt} palette={sandColors} seed={86}/><Chips sand={sand}/></> :
      <ReliefTerrain bounds={innerFloor} heightAt={flat} palette={['#815d4b','#ad8365']} seed={86}/>}
    {stage>=2 && <>
      <Heater night={night}/>
      {production && <><TemperatureProbe position={[-1.67,.21,-.983]}/><TemperatureProbe position={[1.57,.28,-.981]}/></>}
    </>}
    {stage>=3 && <WaterDish ripples={ripples}/>}
    {stage>=4 && <>
      <Shelter position={propLocations.coolHide} scale={[.38,.51,.36]}/>
      <group position={propLocations.warmHide} rotation={[0,.65,0]}>
        <Shelter position={[0,0,0]} scale={[.40,.50,.38]}/>
      </group>
    </>}
    {stage>=6 && <>
      <Bark/>
      <ErodedRock position={[-.19,-.037,.337]} scale={[.174,.115,.145]} form={[1.1,.76,1]} palette={['#7a5743','#ac9176']} seed={3}/>
      <ErodedRock position={[-.38,-.005,-.79]} scale={[.17,.07,.16]} seed={29} palette={['#757259','#9d916f']}/>
      <CanopyLeaf position={[.83,.004,-.86]} rotation={[.47,1.1,-1.10]} scale={.28} seed={73}
        shape="broad" palette={['#6e7045','#aa9558']}/>
    </>}
    {stage>=7 && <HumidityBox/>}
  </>;
});
