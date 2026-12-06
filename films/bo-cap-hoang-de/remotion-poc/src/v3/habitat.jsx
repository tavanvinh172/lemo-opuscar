import React, {useEffect, useMemo} from 'react';
import {BufferGeometry, BoxGeometry, Color, DoubleSide, Float32BufferAttribute, LatheGeometry, Vector2} from 'three';
import {StagePaint} from '../art-style-kit/materials.jsx';
import {InkEdges} from '../art-style-kit/outline.jsx';

function seeded(seed) {
  return () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function Box({at, size, color, ink = false, shadow = false, receive = false}) {
  const geometry = useMemo(() => new BoxGeometry(...size), [size]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <group position={at}>
    <mesh geometry={geometry} castShadow={shadow} receiveShadow={receive} dispose={null}>
      <StagePaint color={color} />
    </mesh>
    {ink && <InkEdges geometry={geometry} opacity={0.60} />}
  </group>;
}

function createColorMesh(positions, colors, indices) {
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3));
  if (indices) geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function Substrate({floorChips = false}) {
  const chips = useMemo(() => {
    const rng = seeded(5056);
    const vertices = [];
    const colors = [];
    const indices = [];
    const shades = ['#ac795a','#c48d64','#d2a775','#9b6c54','#e3b982','#ba916a','#b17c60'];
    for (let n = 0; n < (floorChips ? 1380 : 960); n++) {
      const x = -2.17 + rng()*4.34;
      const z = -1.15 + rng()*2.30;
      const angle = rng()*Math.PI*2;
      const radius = .012 + .061*rng()**1.7;
      const height = .004 + (floorChips ? .008 : .014)*rng();
      const tint = new Color(shades[Math.floor(rng()*shades.length)]);
      const i = vertices.length/3;
      vertices.push(x, height, z);
      colors.push(tint.r,tint.g,tint.b);
      for (let j = 0; j < 5; j++) {
        const theta = j * Math.PI * 2/5 + angle;
        const rim = radius * (.71 + rng()*.48);
        vertices.push(x+Math.cos(theta)*rim, .001, z+Math.sin(theta)*rim*.63);
        colors.push(tint.r*.87,tint.g*.87,tint.b*.87);
        indices.push(i,i+1+(j+1)%5,i+1+j);
      }
    }
    return createColorMesh(vertices,colors,indices);
  }, [floorChips]);
  return <>
    <Box at={[0,-.11,0]} size={[4.46,.22,2.44]} color="#b27d57" receive />
    <mesh geometry={chips} receiveShadow><StagePaint vertexColors /></mesh>
  </>;
}

function corkGeometry(profile) {
  const across = 72;
  const along = 36;
  const stride = across + 1;
  const positions = [];
  const colors = [];
  const indices = [];
  const carve = (i,j,inner) => {
    const u = i/along;
    const angle = Math.PI*j/across;
    const groove = Math.sin(angle*22+Math.sin(u*3)*2);
    const color = new Color(inner ? '#664433' : groove < -.52 ? '#8e583f' : '#b47b50');
    const scar = profile.rugged ? .15*Math.cos(i*.85+j*.49)*Math.cos(j*.76-i*.29) : 0;
    color.lerp(new Color(inner ? '#9f6446' : '#d3a46d'), (inner ? .30 : .28) + .18*Math.sin(j*.51+i*.11)+scar);
    return {position:corkPoint(u,angle,inner,0,profile), color};
  };
  for (const inner of [false,true]) {
    for (let i=0; i<=along; i++) for (let j=0; j<=across; j++) {
      const {position, color} = carve(i,j,inner);
      positions.push(...position);
      colors.push(color.r,color.g,color.b);
    }
  }
  const width = (along+1)*stride;
  for (let i=0; i<along; i++) for (let j=0; j<across; j++) {
    const a=i*stride+j, b=a+1, c=a+stride+1, d=a+stride;
    indices.push(a,d,b,b,d,c,a+width,b+width,d+width,b+width,c+width,d+width);
  }
  for (let j=0; j<across; j++) {
    indices.push(j,j+1,j+width,j+1,j+width+1,j+width);
    const r=along*stride+j;
    indices.push(r,r+width,r+1,r+1,r+width,r+width+1);
  }
  return createColorMesh(positions,colors,indices);
}

const reviewHide = {mouth:.94,length:1.20,height:.59,radius:.67,z:-.35};

function corkPoint(u, angle, inner = false, lift = 0, profile = reviewHide) {
  const groove = Math.sin(angle*22+Math.sin(u*3)*2);
  const tooth = .015*Math.sin(angle*46.23) + .042*Math.sin(angle*10.31);
  const rough = profile.rugged ? .024*Math.sin(u*30+angle*19)*Math.sin(u*15-angle*8)+.026*Math.sin(angle*13+u*8) : 0;
  const gap = (inner ? .003 : .105 + .021*groove + .018*Math.sin(angle*41+2*u)+rough) + lift;
  return [
    profile.mouth + profile.length*u + tooth*(1-u)**3,
    Math.sin(angle)*(profile.height+gap)*(1+.065*Math.sin(u*5)),
    Math.cos(angle)*(profile.radius+gap) + profile.z + .033*Math.sin(u*4),
  ];
}

function Hide({profile = reviewHide, cutaway = false}) {
  const geometry = useMemo(() => corkGeometry(profile), [profile]);
  const backing = useMemo(() => {
    if (!profile.backing) return null;
    const positions = [profile.mouth+profile.length,0,profile.z];
    const indices = [];
    for (let j=0;j<=48;j++) {
      positions.push(...corkPoint(1,Math.PI*j/48,true,.028,profile));
      if (j>0) indices.push(0,j,j+1);
    }
    const result=new BufferGeometry();
    result.setAttribute('position',new Float32BufferAttribute(positions,3));
    result.setIndex(indices);
    result.computeVertexNormals();
    return result;
  }, [profile]);
  const seams = useMemo(() => {
    const rng = seeded(316);
    const vertices = [];
    for (let line = 0; line < 29; line++) {
      const angle = .17 + rng()*2.80;
      const start = .06 + rng()*.68;
      const length = .075 + rng()*.19;
      const point = i => corkPoint(start+length*i/14, angle+.011*Math.sin(i*.29+line), false, .0045, profile);
      for (let i = 0; i < 14; i++) vertices.push(...point(i), ...point(i+1));
    }
    const result = new BufferGeometry();
    result.setAttribute('position', new Float32BufferAttribute(vertices,3));
    return result;
  }, [profile]);
  return <>
    <mesh geometry={geometry} receiveShadow castShadow={!cutaway}>
      <StagePaint side={DoubleSide} vertexColors transparent={cutaway} opacity={cutaway ? .27 : 1} depthWrite={!cutaway} />
    </mesh>
    {backing && <mesh geometry={backing} castShadow receiveShadow>
      <StagePaint color="#51392d" side={DoubleSide} />
    </mesh>}
    {!cutaway&&<lineSegments geometry={seams}>
      <lineBasicMaterial color="#79492f" transparent opacity={.49} />
    </lineSegments>}
  </>;
}

function WaterDish() {
  const bowl = useMemo(() => new LatheGeometry(
    [[0,.014],[.26,.014],[.36,.08],[.37,.123],[.35,.145],[.315,.145],[.295,.085],[0,.085]]
      .map(([x,y]) => new Vector2(x,y)), 56), []);
  return <group position={[-1.68,.002,-.67]} scale={[1,1,.82]}>
    <mesh geometry={bowl} receiveShadow castShadow>
      <StagePaint color="#a49788" side={DoubleSide} />
    </mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.098,0]}>
      <circleGeometry args={[.315,64]} /><meshBasicMaterial color="#7faeb0" />
    </mesh>
    <mesh rotation={[-Math.PI/2,0,.34]} scale={[.55,1,1]} position={[-.05,.102,.025]}>
      <ringGeometry args={[.182,.193,48,1,.24,2.3]} /><meshBasicMaterial color="#d2e4dc" />
    </mesh>
  </group>;
}

function Reflections({at, side = false}) {
  const geometry = useMemo(() => {
    const p = side ? [-.44,.22,0,-.25,.22,0,.43,1.17,0,.25,1.17,0]
      : [-.62,.26,0,-.49,.26,0,.13,1.15,0,.012,1.15,0];
    const geo = new BufferGeometry();
    geo.setAttribute('position',new Float32BufferAttribute(p,3));
    geo.setIndex([0,1,2,0,2,3]);
    return geo;
  }, [side]);
  return <group position={at} rotation={[0,side ? Math.PI/2 : 0,0]}>
    <mesh geometry={geometry} renderOrder={5}>
      <meshBasicMaterial color="#f8ffeb" transparent opacity={side ? .23 : .32} side={DoubleSide} depthWrite={false} />
    </mesh>
    <mesh geometry={geometry} position={[.29,.30,.001]} scale={[.57,.7,1]} renderOrder={5}>
      <meshBasicMaterial color="#ffffff" transparent opacity={.21} side={DoubleSide} depthWrite={false} />
    </mesh>
  </group>;
}

function Glass({exterior}) {
  return <>
    {[-1.23,1.23].map(z => <group key={z}>
      <Box at={[0,-.23,z]} size={[4.56,.12,.083]} color="#334344" ink />
      <Box at={[0,1.58,z]} size={[4.56,.066,.063]} color="#3a4847" ink />
      {[-2.25,2.25].map(x => <Box key={x} at={[x,.675,z]} size={[.065,1.85,.067]} color="#405454" ink />)}
    </group>)}
    {[-2.25,2.25].map(x => <Box key={x} at={[x,1.58,0]} size={[.065,.068,2.48]} color="#405454" ink />)}
    {exterior && <>
      <mesh position={[0,.665,1.221]} renderOrder={4}>
        <planeGeometry args={[4.47,1.83]} />
        <meshBasicMaterial color="#c2ebe4" transparent opacity={.043} side={DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[-2.243,.665,0]} rotation={[0,Math.PI/2,0]} renderOrder={4}>
        <planeGeometry args={[2.4,1.83]} /><meshBasicMaterial color="#b0dad4" transparent opacity={.07} side={DoubleSide} depthWrite={false} />
      </mesh>
      <Reflections at={[-1.79,.16,1.23]} />
      <Reflections at={[-2.249,.16,-.21]} side />
    </>}
    <Reflections at={[1.15,.12,-1.217]} />
  </>;
}

function Grain({at = [0,0,0]}) {
  const geometry = useMemo(() => {
    const rng = seeded(61);
    const points = [];
    for (let line = 0; line < 20; line++) {
      const y = rng()*1.19-.595;
      const start = rng()*2.9-1.86;
      const length = .10+rng()*.61;
      const curve = (i) => [start+i*length/9,y+.011*Math.sin(i*.49+line),0];
      for (let i = 0; i < 9; i++) points.push(...curve(i),...curve(i+1));
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position',new Float32BufferAttribute(points,3));
    return geo;
  }, []);
  return <lineSegments position={at} geometry={geometry}>
    <lineBasicMaterial color="#906341" transparent opacity={.32} />
  </lineSegments>;
}

function Room() {
  return <>
    <Box at={[0,-1.93,0]} size={[26,.12,18]} color="#e0c69a" receive />
    <Box at={[0,2.1,-2.12]} size={[22,8,.18]} color="#aaccc0" />
    <Box at={[0,-1.69,-1.98]} size={[22,.25,.12]} color="#f0e2c3" />
    <Box at={[1.32,2.70,-1.98]} size={[2.58,2.28,.15]} color="#f1dcb9" ink />
    <Box at={[1.32,2.70,-1.88]} size={[2.38,2.08,.06]} color="#bdded6" />
    <Box at={[1.32,1.91,-1.838]} size={[2.38,.49,.04]} color="#a9c494" />
    <Box at={[1.32,2.70,-1.81]} size={[.062,2.10,.066]} color="#f9ecd2" />
    <Box at={[1.32,2.55,-1.81]} size={[2.39,.060,.066]} color="#f9ecd2" />
    <Box at={[1.32,1.57,-1.84]} size={[2.74,.14,.29]} color="#ebcc9f" ink />

    <Box at={[0,-.397,0]} size={[4.78,.21,2.77]} color="#d3a470" ink />
    <Box at={[0,-1.08,0]} size={[4.50,1.29,2.59]} color="#b48757" ink />
    {[-1.11,1.11].map(x => <group key={x}>
      <Box at={[x,-1.11,1.32]} size={[2.10,1.11,.078]} color="#d4a578" ink />
      <Box at={[x,-.70,1.387]} size={[.34,.06,.060]} color="#665145" ink />
    </group>)}
    <Grain at={[0,-1.07,1.361]} />
  </>;
}

export function Habitat({exterior, hide, floorChips, substrate, hideCutaway = false}) {
  return <>
    <Room />
    {substrate ?? <Substrate floorChips={floorChips} />}
    <Hide profile={hide} cutaway={hideCutaway} />
    <WaterDish />
    <Glass exterior={exterior} />
  </>;
}
