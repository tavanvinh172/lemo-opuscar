import React,{useMemo,useEffect} from 'react';
import {BufferGeometry, Float32BufferAttribute, TubeGeometry, CatmullRomCurve3, Vector3} from 'three';
import {tubeMesh} from '../../vfx/water.mjs';
import {treeFrogLooks, treeFrogPalette} from './art-model.mjs';
import {feet, markings, sides, tongueProfile} from './model.mjs';
import {limbChain, torsoPivot, neckPivot, jawHinge} from './rig.mjs';

const {belly, lip, mouth, nostril, eyeRim, iris, pupil, glint, tongue, tonguePad} = treeFrogPalette;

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

export function TreeFrog({pose, look, rotation=0}) {
  const {coat,light,toe,spot} = treeFrogLooks[look ?? pose.art ?? 'moss'] ?? treeFrogLooks.moss;
  const {footX=0, footY=0, pitch=0, head=0, angle=0, lunge=0, throat=1, eyePress=0, blink=0,
    gaze=[0,0], breath=0} = pose;
  const inflate = 1 + .022*breath;
  return <>
    <group position={[pose.x,pose.y,0]} rotation={[0,rotation,0]}>
      {sides.map(side => {
        const {hip, knee, foot, shoulder, elbow, hand} = limbChain(pose, side);
        return <group key={side}>
          <Limb points={[hip, knee, foot]} color={coat} radius={.068}/>
          <Limb points={[shoulder, elbow, hand]} color={light} radius={.053}/>
          {feet.map((x,footIndex) => [0,1,2].map(toeIndex => {
            const offset = toeIndex - 1;
            const end = [x+.135-Math.abs(offset)*.028,-.039,side*(.47+footIndex*.025+offset*.057)];
            return <group key={x+':'+toeIndex} position={[footX,footY,0]}>
              <Limb points={[[x,-.015,side*(.51-footIndex*.079)],[x+.063,-.023,side*(.48+offset*.035)],end]}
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
              <Oval position={[.26,.287,0]} scale={[.406,.045,.325]} color={lip} rotation={[0,0,-.062]}/>
              <Oval position={[.01,.165,0]} scale={[.20+.10*Math.max(0,throat-1),.105*throat,.275]} color={belly}/>
              <group position={jawHinge} rotation={[0,0,angle]}>
                <Oval position={[.28,.023,0]} scale={[.365,.075,.325]} color={belly} rotation={[0,0,.03]}/>
                <Oval position={[.28,.065,0]} scale={[.344,.043,.315]} color={mouth}/>
              </group>
              {sides.map(side => <group key={side}>
                <Oval position={[.085,.48,side*.262]} scale={[.198,.196,.158]} color={coat}/>
                <group position={[.133 + .035*lunge, .51 - .046*eyePress, side*.343]}
                  rotation={[0,side*.33,-.13]} scale={1 - .22*eyePress}>
                  <Oval position={[0,0,0]} scale={[.138,.136,.077]} color={eyeRim} roughness={.34}/>
                  <Oval position={[.009,.004,side*.048]} scale={[.111,.103,.036]} color={iris} roughness={.32}/>
                  <Oval position={[.029+gaze[0],.003+gaze[1],side*.075]} scale={[.080,.042,.014]}
                    color={pupil} rotation={[0,0,-.10]}/>
                  <Oval position={[.056+gaze[0],.049+gaze[1],side*.075]} scale={[.025,.017,.009]} color={glint}/>
                  {blink > .02 && <Oval position={[.005,.005,side*.03]} scale={[.146,.146*blink,.096]} color={coat}/>}
                </group>
                <Oval position={[.546,.387,side*.151]} scale={[.023,.011,.016]} color={nostril}/>
              </group>)}
            </group>
          </group>
        </group>
      </group>
    </group>
    {pose.showTongue && <FrogTongue pose={pose}/>}
  </>;
}

export function FrogTongue({pose}) {
  const geometry = useMemo(() => {
    if (!pose.showTongue) return null;
    const {arc, radii} = tongueProfile(pose);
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
    <mesh geometry={geometry} dispose={null}><meshStandardMaterial color={tongue} roughness={.40}/></mesh>
    <Oval position={pose.tongueTip} scale={pose.contact?[.093,.037,.093]:[.087,.058,.067]}
      rotation={[0,0,.24]} color={tonguePad} roughness={.34}/>
  </>;
}
