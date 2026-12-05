import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Object3D} from 'three';
import {Link, Oval, Shadow, Toon} from './materials.jsx';

function random(seed) {
  let value = seed;
  return () => {
    value = (Math.imul(1664525, value) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function Block({p, size, color, rotation}) {
  return <mesh position={p} rotation={rotation} castShadow receiveShadow><boxGeometry args={size} /><Toon color={color} /></mesh>;
}

function Litter() {
  const count = 380;
  const instances = useRef(null);
  useLayoutEffect(() => {
    const rng = random(7743);
    const pivot = new Object3D();
    const color = new Color();
    const palette = ['#825b4c','#ba8762','#775144','#b17d55','#977255','#d0a175'];
    for (let i = 0; i < count; i++) {
      pivot.position.set(rng()*6.86-3.43, 0.007 + rng()*0.008, rng()*3.08-1.54);
      pivot.rotation.set(rng()*0.22, rng()*Math.PI*2, rng()*0.18);
      pivot.scale.set(0.025+rng()*0.075, 0.018+rng()*0.014, 0.020+rng()*0.045);
      pivot.updateMatrix();
      instances.current.setMatrixAt(i,pivot.matrix);
      instances.current.setColorAt(i,color.set(palette[i % palette.length]));
    }
    instances.current.instanceMatrix.needsUpdate = true;
    instances.current.instanceColor.needsUpdate = true;
  }, []);
  return <instancedMesh ref={instances} args={[undefined, undefined, count]} castShadow receiveShadow>
    <icosahedronGeometry args={[1, 0]} /><Toon color="#ffffff" />
  </instancedMesh>;
}

const ARC_STEPS = 24;
const BARK_ROWS = 23;
function barkPoint(row, point, inner) {
  const angle = (0.025+point*0.95/ARC_STEPS) * Math.PI;
  const x = 1.29 + row / BARK_ROWS * 2.03;
  const ridges = Math.sin(point*2.75)*0.017 + Math.sin(point*1.95 + row*.3)*0.018;
  const thickness = inner ? 0 : .105 + ridges;
  const entry = (Math.sin(point * 0.78) + Math.cos(point * 2.98)) * 0.061;
  return [
    x + entry * (1 - row / BARK_ROWS),
    .01 + Math.sin(angle) * (.72 + thickness) + Math.sin(row*.26)*.024,
    Math.cos(angle) * (.91 + thickness),
  ];
}

function Bark() {
  const geometry = useMemo(() => {
    const vertices = [], colors = [], indices = [];
    const tint = ['#996045','#ab7751','#bc885c','#8e5c42','#a26d48','#b48059'];
    const circumference = ARC_STEPS + 1;
    const width = (BARK_ROWS + 1) * circumference;
    for (const inner of [false,true]) {
      for (let row=0; row<=BARK_ROWS; row++) {
        for (let arc=0; arc<=ARC_STEPS; arc++) {
          vertices.push(...barkPoint(row,arc,inner));
          const c = new Color(inner ? '#4c3130' : tint[(arc * 7 + Math.floor(row/6)) % tint.length]);
          colors.push(c.r,c.g,c.b);
        }
      }
    }
    function quad(a,b,c,d,reverse = false) {
      if (reverse) indices.push(a,c,b,a,d,c);
      else indices.push(a,b,c,a,c,d);
    }
    for (let row=0; row<BARK_ROWS; row++) {
      for (let arc=0; arc<ARC_STEPS; arc++) {
        const a = row*circumference+arc;
        quad(a,a+1,a+circumference+1,a+circumference);
        quad(a+width,a+width+1,a+width+circumference+1,a+width+circumference,true);
      }
    }
    for (let arc=0; arc<ARC_STEPS; arc++) {
      quad(arc,arc+width,arc+width+1,arc+1);
      const end = BARK_ROWS*circumference+arc;
      quad(end,end+width,end+width+1,end+1,true);
    }
    const model = new BufferGeometry();
    model.setAttribute('position',new Float32BufferAttribute(vertices,3));
    model.setAttribute('color',new Float32BufferAttribute(colors,3));
    model.setIndex(indices);
    model.computeVertexNormals();
    return model;
  }, []);
  return (
    <group>
      <Shadow position={[2.33,0.012,0]} width={2.9} depth={2.35} opacity={1} />
      <mesh geometry={geometry} castShadow receiveShadow><Toon color="#ffffff" side={DoubleSide} vertexColors /></mesh>
      {[4, 7, 10, 15, 19, 22].flatMap((arc) => [3, 8, 13, 18].map((row) => {
        const start = barkPoint(row-1,arc,false);
        const end = barkPoint(row+2,arc,false);
        start[1] += .012;
        end[1] += .012;
        return <Link key={`rib-${arc}-${row}`} start={start} end={end} radius={.010} color="#644634" />;
      }))}
    </group>
  );
}

export function Terrarium({wide}) {
  return (
    <group>
      <Block p={[0,-0.63,0]} size={[7.7,0.22,3.82]} color="#d0a477" />
      <Block p={[0,-0.84,0]} size={[7.45,.20,3.58]} color="#49372f" />
      <Block p={[0,-0.23,0]} size={[7,0.45,3.19]} color="#986b4a" />
      <Block p={[0,-0.35,1.61]} size={[7.14,.18,.11]} color="#152d35" />
      <Block p={[0,1.83,-1.63]} size={[7.14,.10,.10]} color="#263d40" />
      {[-3.53,3.53].map((x) => (
        <group key={x}>
          <Block p={[x,.75,-1.63]} size={[.075,2.24,.10]} color="#263d40" />
          <Block p={[x,1.83,0]} size={[.075,.10,3.27]} color="#263d40" />
          {wide && <Block p={[x,.75,1.63]} size={[.075,2.24,.10]} color="#314d50" />}
        </group>
      ))}
      {wide && <Block p={[0,1.83,1.63]} size={[7.14,.10,.10]} color="#314d50" />}
      {[-2.73,-2.48,.42].map((x,index) =>
        <Link key={x} start={[x,0.92+index*.1,-1.59]} end={[x+.38,1.61,-1.59]}
          radius={index===0 ? .019 : .011} color="#d6e9dc" />
      )}
      <mesh position={[0,.83,-1.635]} renderOrder={2}>
        <planeGeometry args={[7.02,2]} /><meshPhysicalMaterial color="#a5c9c7" transparent opacity={.12}
          roughness={.09} metalness={.12} clearcoat={1} clearcoatRoughness={.04}
          depthWrite={false} side={DoubleSide} />
      </mesh>
      <mesh position={[0,.83,1.635]} renderOrder={4}>
        <planeGeometry args={[7.02,2]} /><meshPhysicalMaterial color="#a8d6d8" transparent opacity={.055}
          roughness={.08} metalness={.2} clearcoat={1} clearcoatRoughness={.035}
          depthWrite={false} side={DoubleSide} />
      </mesh>
      <Litter />
      <Bark />
      <Oval position={[-2.74,.07,-.94]} scale={[.31,.15,.27]} color="#886760" />
      <Oval position={[-2.47,.045,-1.10]} scale={[.21,.10,.17]} color="#a58672" />
    </group>
  );
}
