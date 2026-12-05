import React from 'react';

export function CinematicLighting({portrait = false}) {
  return <>
    <ambientLight intensity={0.34} color="#96aac3" />
    <hemisphereLight intensity={0.46} color="#dff0e4" groundColor="#38251f" />
    <directionalLight position={[-4.8,7.5,5.2]} intensity={2.15} color="#ffe2c5"
      castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-near={0.1} shadow-camera-far={18}
      shadow-camera-left={-5} shadow-camera-right={5}
      shadow-camera-top={5} shadow-camera-bottom={-5}
      shadow-bias={-0.00018} shadow-normalBias={0.025} />
    <directionalLight position={[3.5,3.1,-4.8]} intensity={portrait ? 1.38 : 1.18} color="#76bde0" />
    <directionalLight position={[-1.2,2.1,-0.5]} intensity={0.25} color="#f4a96e" />
  </>;
}
