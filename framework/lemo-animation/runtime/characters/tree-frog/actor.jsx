import React,{useMemo,useEffect} from 'react';
import {BufferGeometry, Float32BufferAttribute, TubeGeometry, CatmullRomCurve3, Vector3} from 'three';
import {tubeMesh} from '../../vfx/water.mjs';
import {jawHinge} from './strike.mjs';

const skin = '#86b95a', light = '#b6d270', belly = '#ecdb9d';
const sides = [-1, 1];
const markings = [
  [-.53,.51,.26,.042],[-.37,.59,.30,.037],[-.23,.61,.32,.023],
  [-.58,.42,.33,.026],[-.41,.44,.39,.041],[-.19,.47,.39,.027],
  [-.05,.53,.31,.024],[.04,.48,.39,.025],[.37,.49,.27,.019],
];

function Oval({position,scale,color,rotation,roughness=.57}) {
  return <mesh position={position} scale={scale} rotation={rotation}>
    <sphereGeometry args={[1,32,24]}/>
    <meshStandardMaterial color={color} roughness={roughness}/>
  </mesh>;
}
function Limb({points, radius, color}) {
  const geometry = useMemo(() => new TubeGeometry(
    new CatmullRomCurve3(points.map(point => new Vector3(...point))), 18, radius, 10
  ), [points,radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} dispose={null}><meshStandardMaterial color={color}/></mesh>;
}

export function TreeFrog({pose,look='moss',rotation=0}) {
  const coat = look === 'lime' ? '#a4c564' : look === 'jade' ? '#5ea887' : skin;
  const toe = look === 'jade' ? '#d6b67e' : '#cbbc73';
  const {footX,footY} = pose;
  return <group position={[pose.x,pose.y,0]} rotation={[0,rotation,0]}>
    <Oval position={[-.28,.32,0]} scale={[.55,.33,.41]} color={coat} rotation={[0,0,.29]}/>
    <Oval position={[-.20,.19,0]} scale={[.46,.21,.35]} color={belly} rotation={[0,0,.09]}/>
    <group position={jawHinge} rotation={[0,0,pose.angle]}>
      <Oval position={[.28,.023,0]} scale={[.365,.075,.325]} color={belly} rotation={[0,0,.03]}/>
      <Oval position={[.28,.065,0]} scale={[.344,.043,.315]} color="#593b44"/>
    </group>
    <Oval position={[.20,.35,0]} scale={[.484,.177,.37]} color={coat} rotation={[0,0,-.11]}/>
    <Oval position={[.26,.287,0]} scale={[.406,.045,.325]} color="#434e34" rotation={[0,0,-.062]}/>
    {sides.map(side => <group key={side}>
      <Oval position={[-.50,.19,side*.32]} scale={[.34,.23,.186]} color={coat} rotation={[0,side*.18,.28]}/>
      <Limb points={[[ -.65,.18,side*.40],[-.58,.066,side*.49],[-.35+footX,-.025+footY,side*.51]]}
        color={coat} radius={.068}/>
      <Limb points={[[.04,.28,side*.31],[.057,.155,side*.39],[.23+footX,-.025+footY,side*.431]]}
        color={light} radius={.053}/>
      {[-.35,.23].map((x,foot) => [0,1,2].map(toeIndex => {
        const offset = toeIndex - 1;
        const end = [x+.135-Math.abs(offset)*.028,-.039,side*(.47+foot*.025+offset*.057)];
        return <group key={x+':'+toeIndex} position={[footX,footY,0]}>
          <Limb points={[[x,-.015,side*(.51-foot*.079)],[x+.063,-.023,side*(.48+offset*.035)],end]}
            color={toe} radius={.016}/>
          <Oval position={end} scale={[.038,.021,.027]} color={toe}/>
        </group>;
      }))}
      <Oval position={[.085,.48,side*.262]} scale={[.198,.196,.158]} color={coat}/>
      <group position={[.133 + .035*pose.lunge,.51,side*.343]} rotation={[0,side*.33,-.13]}>
        <Oval position={[0,0,0]} scale={[.138,.136,.077]} color="#9b652d" roughness={.34}/>
        <Oval position={[.009,.004,side*.048]} scale={[.111,.103,.036]} color="#e7b953" roughness={.32}/>
        <Oval position={[.029,.003,side*.075]} scale={[.080,.042,.014]} color="#222522" rotation={[0,0,-.10]}/>
        <Oval position={[.056,.049,side*.075]} scale={[.025,.017,.009]} color="#fff5cb"/>
      </group>
      <Oval position={[.546,.387,side*.151]} scale={[.023,.011,.016]} color="#485136"/>
      {markings.map(([x,y,z,size]) => <Oval key={x+':'+y} position={[x,y,z*side]}
        scale={[size,size*.66,.013]} color="#638c46" rotation={[side*-.24,.14,0]}/>)}
    </group>)}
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
