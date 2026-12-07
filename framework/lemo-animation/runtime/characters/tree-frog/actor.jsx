import React,{useMemo,useEffect} from 'react';
import {BufferGeometry, Float32BufferAttribute, TubeGeometry, CatmullRomCurve3, Vector3} from 'three';
import {tubeMesh} from '../../vfx/water.mjs';
import {twoBoneIK} from '../../interaction/ik.mjs';
import {jawHinge, neckPivot, torsoPivot, torsoPoint, headPoint} from './strike.mjs';

const skin = '#86b95a', belly = '#ecdb9d';
const looks = {
  moss:{coat:skin,light:'#b6d270',toe:'#cbbc73',spot:'#638c46'},
  lime:{coat:'#a4c564',light:'#c8e08a',toe:'#cbbc73',spot:'#7a9c4c'},
  jade:{coat:'#5ea887',light:'#93d2b6',toe:'#d6b67e',spot:'#3f7f68'},
};
const sides = [-1, 1];
const markings = [
  [-.53,.51,.26,.042],[-.37,.59,.30,.037],[-.23,.61,.32,.023],
  [-.58,.42,.33,.026],[-.41,.44,.39,.041],[-.19,.47,.39,.027],
  [-.05,.53,.31,.024],[.04,.48,.39,.025],[.37,.49,.27,.019],
];
// Rest limb joints for the near side; the far side mirrors z.
const rear = {root:[-.65,.18,.40], knee:[-.58,.066,.49], end:[-.35,-.025,.51]};
const front = {root:[.04,.28,.31], knee:[.057,.155,.39], end:[.23,-.025,.431]};
const span = (a, b) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);
const mirror = (point, side) => [point[0], point[1], point[2]*side];
const bones = limb => ({
  upper: span(limb.root, limb.knee), lower: span(limb.knee, limb.end),
  pole: limb.knee.map((value, axis) => value - limb.root[axis]),
});
const rearBones = bones(rear), frontBones = bones(front);
const feet = [-.35, .23];

function Oval({position,scale,color,rotation,roughness=.40}) {
  return <mesh position={position} scale={scale} rotation={rotation} castShadow receiveShadow>
    <sphereGeometry args={[1,32,24]}/>
    <meshStandardMaterial color={color} roughness={roughness}/>
  </mesh>;
}
function Limb({points, radius, color}) {
  const key = points.flat().map(value => value.toFixed(5)).join(',');
  const geometry = useMemo(() => new TubeGeometry(
    new CatmullRomCurve3(points.map(point => new Vector3(...point))), 18, radius, 10
  ), [key, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} dispose={null} castShadow receiveShadow>
    <meshStandardMaterial color={color}/>
  </mesh>;
}

export function TreeFrog({pose, look='moss', rotation=0}) {
  const {coat,light,toe,spot} = looks[look] ?? looks.moss;
  const {footX=0, footY=0, pitch=0, head=0, angle=0, lunge=0, throat=1, eyePress=0, blink=0,
    gaze=[0,0], breath=0} = pose;
  const inflate = 1 + .022*breath;
  return <group position={[pose.x,pose.y,0]} rotation={[0,rotation,0]}>
    {sides.map(side => {
      const hip = torsoPoint(mirror(rear.root, side), pose);
      const foot = [rear.end[0]+footX, rear.end[1]+footY, rear.end[2]*side];
      const leg = twoBoneIK({root:hip, target:foot, ...rearBones, pole:mirror(rearBones.pole, side)});
      const shoulder = torsoPoint(mirror(front.root, side), pose);
      const hand = [front.end[0]+footX, front.end[1]+footY, front.end[2]*side];
      const arm = twoBoneIK({root:shoulder, target:hand, ...frontBones, pole:mirror(frontBones.pole, side)});
      return <group key={side}>
        <Limb points={[hip, leg.knee, foot]} color={coat} radius={.068}/>
        <Limb points={[shoulder, arm.knee, hand]} color={light} radius={.053}/>
        {feet.map((x,foot) => [0,1,2].map(toeIndex => {
          const offset = toeIndex - 1;
          const end = [x+.135-Math.abs(offset)*.028,-.039,side*(.47+foot*.025+offset*.057)];
          return <group key={x+':'+toeIndex} position={[footX,footY,0]}>
            <Limb points={[[x,-.015,side*(.51-foot*.079)],[x+.063,-.023,side*(.48+offset*.035)],end]}
              color={toe} radius={.016}/>
            <Oval position={end} scale={[.038,.021,.027]} color={toe}/>
          </group>;
        }))}
      </group>;
    })}
    <group position={torsoPivot} rotation={[0,0,pitch]}>
      <group position={[-torsoPivot[0],-torsoPivot[1],0]}>
        <Oval position={[-.28,.32,0]} scale={[.55,.33*inflate,.41]} color={coat} rotation={[0,0,.29]}/>
        <Oval position={[-.20,.19,0]} scale={[.46,.21*inflate,.35]} color={belly} rotation={[0,0,.09]}/>
        {sides.map(side => <group key={side}>
          <Oval position={[-.50,.19,side*.32]} scale={[.34,.23,.186]} color={coat} rotation={[0,side*.18,.28]}/>
          {markings.map(([x,y,z,size]) => <Oval key={x+':'+y} position={[x,y,z*side]}
            scale={[size,size*.66,.013]} color={spot} rotation={[side*-.24,.14,0]}/>)}
        </group>)}
        <group position={neckPivot} rotation={[0,0,head]}>
          <group position={[-neckPivot[0],-neckPivot[1],0]}>
            <Oval position={[.20,.35,0]} scale={[.484,.177,.37]} color={coat} rotation={[0,0,-.11]}/>
            <Oval position={[.26,.287,0]} scale={[.406,.045,.325]} color="#434e34" rotation={[0,0,-.062]}/>
            <Oval position={[.01,.165,0]} scale={[.20+.10*Math.max(0,throat-1),.105*throat,.275]} color={belly}/>
            <group position={jawHinge} rotation={[0,0,angle]}>
              <Oval position={[.28,.023,0]} scale={[.365,.075,.325]} color={belly} rotation={[0,0,.03]}/>
              <Oval position={[.28,.065,0]} scale={[.344,.043,.315]} color="#593b44"/>
            </group>
            {sides.map(side => <group key={side}>
              <Oval position={[.085,.48,side*.262]} scale={[.198,.196,.158]} color={coat}/>
              <group position={[.133 + .035*lunge, .51 - .046*eyePress, side*.343]}
                rotation={[0,side*.33,-.13]} scale={1 - .22*eyePress}>
                <Oval position={[0,0,0]} scale={[.138,.136,.077]} color="#9b652d" roughness={.34}/>
                <Oval position={[.009,.004,side*.048]} scale={[.111,.103,.036]} color="#e7b953" roughness={.32}/>
                <Oval position={[.029+gaze[0],.003+gaze[1],side*.075]} scale={[.080,.042,.014]}
                  color="#222522" rotation={[0,0,-.10]}/>
                <Oval position={[.056+gaze[0],.049+gaze[1],side*.075]} scale={[.025,.017,.009]} color="#fff5cb"/>
                {blink > .02 && <Oval position={[.005,.005,side*.03]} scale={[.146,.146*blink,.096]} color={coat}/>}
              </group>
              <Oval position={[.546,.387,side*.151]} scale={[.023,.011,.016]} color="#485136"/>
            </group>)}
          </group>
        </group>
      </group>
    </group>
  </group>;
}

export function FrogTongue({pose}) {
  const geometry = useMemo(() => {
    if (!pose.showTongue) return null;
    const start = new Vector3(...pose.root);
    const end = new Vector3(...pose.tongueTip);
    const arc = Array.from({length: 23}, (_, i) => {
      const u = i / 22;
      const point = start.clone().lerp(end,u);
      point.y += Math.sin(Math.PI*u) * Math.min(.14,start.distanceTo(end)*.24);
      return point.toArray();
    });
    const radii = arc.map((_,i) => .061 - .032 * Math.sin(i/22*Math.PI*.83));
    const data = tubeMesh(arc,radii,{radial: 14});
    const mesh = new BufferGeometry();
    mesh.setAttribute('position',new Float32BufferAttribute(data.positions,3));
    mesh.setIndex(data.indices);
    mesh.computeVertexNormals();
    return mesh;
  }, [pose]);
  useEffect(() => () => geometry?.dispose(), [geometry]);
  if (!geometry) return null;
  return <>
    <mesh geometry={geometry} dispose={null}><meshStandardMaterial color="#e98e9e" roughness={.40}/></mesh>
    <Oval position={pose.tongueTip} scale={pose.contact?[.093,.037,.093]:[.087,.058,.067]}
      rotation={[0,0,.24]} color="#f2a4ad" roughness={.34}/>
  </>;
}
