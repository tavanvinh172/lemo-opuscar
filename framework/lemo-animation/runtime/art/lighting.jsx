import React from 'react';
import {Vector3} from 'three';

export const daylight = {
  key: new Vector3(-3.6, 7, 4.5).normalize(),
  fill: '#f4e8da',
  keyColor: '#fff1da',
};

export function Daylight({profile = daylight}) {
  return <>
    <ambientLight color={profile.fill} intensity={profile.ambient??1.52} />
    <directionalLight color={profile.keyColor} intensity={profile.keyIntensity??2.45}
      position={profile.key.clone().multiplyScalar(10)} castShadow
      shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-left={-4} shadow-camera-right={4}
      shadow-camera-top={4} shadow-camera-bottom={-4}
      shadow-camera-near={0.2} shadow-camera-far={22}
      shadow-normalBias={0.02} shadow-bias={-0.00012} />
    {profile.rimIntensity>0&&<directionalLight position={[3,5,-5]} color={profile.rimColor} intensity={profile.rimIntensity}/>}
  </>;
}
