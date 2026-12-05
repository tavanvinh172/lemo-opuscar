import React, {useMemo} from 'react';
import {BackSide, BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Vector3} from 'three';
import {Oval, Shadow, Toon} from './materials.jsx';
import {restRig} from './scorpion-rig.mjs';

const ink = '#1c232b';
const shell = '#405365';
const ridge = '#66828c';
const joint = '#38313a';
const accent = '#675660';
const upwards = new Vector3(0,1,0);
const fallback = new Vector3(0,0,1);

function sculptSweep(points, radii, samples = 22, sides = 18) {
  const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)));
  const vertices = [], indices = [];
  for (let ring = 0; ring <= samples; ring++) {
    const t = ring / samples;
    const center = curve.getPoint(t);
    const direction = curve.getTangent(t);
    const side = new Vector3().crossVectors(direction, upwards);
    if (side.lengthSq() < .001) side.crossVectors(direction, fallback);
    side.normalize();
    const up = new Vector3().crossVectors(side, direction).normalize();
    const profile = t * (radii.length - 1);
    const low = Math.min(Math.floor(profile), radii.length - 2);
    const part = (1-Math.cos((profile-low)*Math.PI))/2;
    const height = radii[low][0] * (1-part) + radii[low+1][0] * part;
    const width = radii[low][1] * (1-part) + radii[low+1][1] * part;
    for (let n=0; n<sides; n++) {
      const theta = n / sides * Math.PI * 2;
      const point = center.clone()
        .addScaledVector(up, Math.sin(theta) * height)
        .addScaledVector(side, Math.cos(theta) * width);
      vertices.push(point.x, point.y, point.z);
      if (ring < samples) {
        const a = ring*sides+n;
        const b = ring*sides+(n+1)%sides;
        indices.push(a,a+sides,b,b,a+sides,b+sides);
      }
    }
  }
  for (let n=1; n<sides-1; n++) {
    const end = samples * sides;
    indices.push(0,n,n+1,end,end+n+1,end+n);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(vertices,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function Sculpt({points, radii, color, stroke = 0.007, samples, sides}) {
  const [geometry, outline] = useMemo(() => {
    const geo = sculptSweep(points, radii, samples, sides);
    if (!stroke) return [geo,null];
    const hull = geo.clone();
    const p = hull.getAttribute('position');
    const normal = hull.getAttribute('normal');
    for (let i = 0; i < p.count; i++) {
      p.setXYZ(i,p.getX(i)+normal.getX(i)*stroke,p.getY(i)+normal.getY(i)*stroke,p.getZ(i)+normal.getZ(i)*stroke);
    }
    return [geo,hull];
  }, [points,radii,stroke,samples,sides]);
  return <group>
    <mesh geometry={geometry}><Toon color={color} /></mesh>
    {outline && <mesh geometry={outline}><meshBasicMaterial color="#202631" side={BackSide} /></mesh>}
  </group>;
}

function Abdomen() {
  return <group>
    <Sculpt points={[[-.74,.31,0],[-.42,.31,0],[-.02,.32,0],[.38,.33,0],[.61,.32,0]]}
      radii={[[.036,.074],[.099,.253],[.105,.320],[.112,.28],[.063,.163]]} color={ink} />
    {[.31,.355,.369,.35,.316,.266].map((width,i) => {
      const x=.16-i*.143;
      const y=.382-i*.009;
      return <group key={i}>
        <Sculpt points={[[x-.13,y,0],[x-.04,y+.019,0],[x+.052,y+.008,0],[x+.084,y-.016,0]]}
          radii={[[.070,width*.86],[.129-i*.010,width],[.105-i*.009,width*.96],[.050,width*.78]]}
          color={i%2 ? '#45596a' : '#4d6273'} stroke={.005} />
        <Sculpt points={[[x-.065,y+.106-i*.009,-width*.60],[x-.038,y+.137-i*.010,0],[x-.065,y+.106-i*.009,width*.60]]}
          radii={[[.003,.005],[.012,.014],[.003,.005]]} color={ridge} stroke={0} />
      </group>;
    })}
    <Sculpt points={[[.06,.34,0],[.25,.354,0],[.47,.362,0],[.59,.328,0],[.65,.30,0]]}
      radii={[[.070,.24],[.159,.329],[.134,.285],[.082,.224],[.029,.132]]} color={shell} />
    <Sculpt points={[[.12,.467,0],[.30,.502,0],[.51,.447,0]]}
      radii={[[.010,.125],[.023,.203],[.005,.120]]} color={ridge} stroke={0} />
    {[-1,1].map((side) => <group key={side}>
      <Oval position={[.397,.501,side*.050]} scale={[.023,.014,.020]} color="#171f27" />
      <Oval position={[.404,.512,side*.048]} scale={[.006,.004,.006]} color="#d5a27a" />
      <Oval position={[.552,.414,side*.176]} scale={[.016,.011,.014]} color="#222c32" />
      <Oval position={[.592,.390,side*.151]} scale={[.012,.010,.011]} color="#222c32" />
    </group>)}
  </group>;
}

function Leg({leg}) {
  const {shoulder,knee,ankle,toe} = leg;
  return <group>
    <Sculpt points={[shoulder,knee]} radii={[[.043,.042],[.074,.060],[.044,.040]]} color={shell} stroke={.004} />
    <Sculpt points={[knee,ankle]} radii={[[.042,.042],[.045,.047],[.025,.024]]} color="#485867" stroke={.004} />
    <Sculpt points={[ankle,toe]} radii={[[.025,.022],[.015,.017],[.008,.012]]} color={ink} stroke={.003} />
    <Oval position={knee} scale={[.044,.039,.043]} color={accent} />
  </group>;
}

function Claw({claw}) {
  const {side,shoulder,elbow,wrist} = claw;
  const z = (value) => side * value;
  const start = [1.006,.205,z(.50)];
  return <group>
    <Sculpt points={[shoulder,elbow,wrist]} radii={[[.061,.054],[.090,.092],[.066,.071]]} color={shell} />
    <Sculpt points={[wrist,[.90,.211,z(.505)],[1.09,.201,z(.519)],[1.20,.189,z(.513)]]}
      radii={[[.061,.073],[.125,.169],[.105,.171],[.036,.092]]} color="#435363" stroke={.009} />
    <Sculpt points={[[.822,.281,z(.482)],[1.003,.317,z(.504)],[1.145,.274,z(.529)]]}
      radii={[[.009,.046],[.022,.111],[.008,.038]]} color="#607585" stroke={0} />
    <Sculpt points={[start,[1.23,.183,z(.635)],[1.39,.145,z(.632)],[1.47,.124,z(.549)]]}
      radii={[[.057,.051],[.062,.073],[.040,.052],[.005,.010]]} color={shell} />
    <Sculpt points={[start,[1.19,.189,z(.389)],[1.34,.154,z(.364)],[1.43,.130,z(.456)]]}
      radii={[[.057,.049],[.064,.067],[.039,.042],[.006,.010]]} color="#4a5c6b" />
    {[0,1,2].map((i) => <Oval key={i} position={[1.22+i*.049,.181-i*.012,z(.558+i*.008)]}
      scale={[.018,.014,.016]} color={ink} />)}
  </group>;
}

function Tail({points}) {
  const cap = points.at(-1);
  return <group>
    {points.slice(1).map((end,i) => {
      const start = points[i];
      const radius = .136-i*.015;
      const mid = start.map((v,n) => (v+end[n])/2 + (n===1 ? .016 : 0));
      return <Sculpt key={i} points={[start,mid,end]} radii={[[radius*.7,radius*.74],[radius,radius],[radius*.60,radius*.65]]}
        color={i%2 ? '#485a66' : shell} stroke={.006} />;
    })}
    <Sculpt points={[cap,[-.96,1.20,.111],[-.85,1.113,.117],[-.867,1.02,.12]]}
      radii={[[.058,.055],[.071,.072],[.041,.036],[.006,.008]]} color={ink} />
  </group>;
}

export function ScorpionModel({rig = restRig, shadows = true}) {
  return <group>
    {shadows && <Shadow position={[.04,.008,0]} width={2.85} depth={1.52} opacity={.84} />}
    {rig.legs.map((leg) => <Leg key={leg.id} leg={leg} />)}
    <Abdomen />
    {rig.claws.map((claw) => <Claw key={claw.side} claw={claw} />)}
    <Tail points={rig.tail} />
  </group>;
}
