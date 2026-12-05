import React, {useMemo} from 'react';
import {BackSide, BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Vector3} from 'three';
import {Oval, Shadow, Shell, Toon} from './materials.jsx';
import {restRig} from './scorpion-rig.mjs';

const ink = '#1c232b';
const shell = '#111d28';
const ridge = '#506d7c';
const accent = '#82705a';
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

function Sculpt({points, radii, color, stroke = 0.008, samples, sides, lustre = true}) {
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
    <mesh geometry={geometry} castShadow receiveShadow>{lustre ? <Shell color={color} /> : <Toon color={color} />}</mesh>
    {outline && <mesh geometry={outline}><meshBasicMaterial color="#202631" side={BackSide} /></mesh>}
  </group>;
}

function Abdomen() {
  return <group>
    <Sculpt points={[[-.78,.31,0],[-.48,.32,0],[-.10,.33,0],[.25,.34,0],[.56,.33,0]]}
      radii={[[.036,.09],[.125,.274],[.155,.355],[.153,.34],[.087,.22]]} color={ink} stroke={0.002} />
    {Array.from({length:7},(_,i) => {
      const width=.31 + Math.sin((i/6)*Math.PI)*.042;
      const x=.30-i*.158;
      const y=.398-i*.006;
      return <group key={i}>
        <Sculpt points={[[x-.142,y-.018,0],[x-.07,y+.011,0],[x+.055,y+.009,0],[x+.145,y-.026,0]]}
          radii={[[.046,width*.82],[.108,width],[.111,width*.98],[.043,width*.76]]}
          color={i%2 ? '#172632' : '#203443'} stroke={.002} />
        <Sculpt points={[[x-.067,y+.094,-width*.72],[x-.023,y+.116,0],[x-.067,y+.094,width*.72]]}
          radii={[[.002,.003],[.009,.012],[.002,.003]]} color={ridge} stroke={0} />
      </group>;
    })}
  </group>;
}

function Pectines() {
  return <group>
    {[-1,1].map(side => <group key={side}>
      <Sculpt points={[[-.20,.16,side*.12],[-.22,.105,side*.25],[-.26,.073,side*.37]]}
        radii={[[.025,.018],[.020,.016],[.012,.012]]} color="#947b57" stroke={.002} />
      {Array.from({length:9},(_,i) => <Sculpt key={i}
        points={[[-.20,.12,side*(.22+i*.019)],[-.245,.084,side*(.24+i*.019)],[-.295,.034,side*(.245+i*.019)]]}
        radii={[[.009,.009],[.007,.007],[.002,.003]]} color={i%2 ? '#9b845f' : '#c4a875'} stroke={0} />)}
    </group>)}
  </group>;
}

function Carapace() {
  return <group>
    <Sculpt points={[[.31,.33,0],[.43,.355,0],[.64,.36,0],[.83,.33,0],[.94,.287,0]]}
      radii={[[.095,.20],[.194,.31],[.203,.37],[.147,.34],[.05,.18]]} color="#172a38" stroke={.003} samples={36} sides={28} />
    {[-1,1].map(side => <group key={side}>
      <Oval position={[.77,.405,side*.22]} scale={[.026,.018,.026]} color="#060d13" />
      <Oval position={[.784,.414,side*.226]} scale={[.008,.006,.007]} color="#d6e5e5" />
      {[0,1,2].map(i => <Oval key={i} position={[.855+i*.022,.32,side*(.24+i*.015)]}
        scale={[.009,.007,.009]} color="#17232d" />)}
    </group>)}
    <Sculpt points={[[.90,.225,-.04],[.99,.185,0],[.91,.207,.04]]}
      radii={[[.026,.032],[.032,.035],[.02,.025]]} color="#705648" stroke={.002} />
    {[-1,1].map(side => <Sculpt key={side}
      points={[[.94,.184,side*.015],[1.005,.155,side*.045],[1.075,.13,side*.05]]}
      radii={[[.021,.018],[.015,.015],[.003,.006]]} color="#29242a" stroke={.001} />)}
  </group>;
}

function Leg({leg}) {
  const {shoulder,knee,ankle,toe} = leg;
  const side = Math.sign(shoulder[2]) || 1;
  const bendA = [shoulder[0]*.56+knee[0]*.44,shoulder[1]*.56+knee[1]*.44+.035,shoulder[2]*.52+knee[2]*.48+side*.035];
  const bendB = [knee[0]*.56+ankle[0]*.44,knee[1]*.56+ankle[1]*.44-.032,knee[2]*.52+ankle[2]*.48+side*.025];
  return <group>
    <Oval position={shoulder} scale={[.062,.041,.061]} color="#0b151d" />
    <Sculpt points={[shoulder,bendA,knee]} radii={[[.050,.047],[.066,.058],[.054,.046]]} color="#233844" stroke={.005} samples={24} sides={18} />
    <Sculpt points={[knee,bendB,ankle]} radii={[[.047,.040],[.039,.035],[.026,.024]]} color="#192a34" stroke={.004} samples={22} sides={16} />
    <Sculpt points={[ankle,toe]} radii={[[.022,.020],[.013,.014],[.004,.008]]} color="#111d26" stroke={.001} samples={14} sides={12} />
    <Oval position={knee} scale={[.034,.028,.034]} color="#4b5c67" />
  </group>;
}

function Claw({claw}) {
  const {side,shoulder,elbow,wrist} = claw;
  const z = (value) => side * value;
  const start = [1.005,.205,z(.52)];
  return <group>
    <Sculpt points={[shoulder,elbow,wrist]} radii={[[.066,.058],[.104,.102],[.082,.078]]} color="#263b49" stroke={.002} samples={28} sides={20} />
    <Sculpt points={[wrist,[.91,.224,z(.515)],[1.10,.220,z(.52)],[1.31,.191,z(.52)]]}
      radii={[[.074,.086],[.195,.235],[.177,.257],[.074,.164]]} color="#111d28" stroke={.004} samples={40} sides={30} />
    <Sculpt points={[start,[1.34,.188,z(.70)],[1.52,.145,z(.69)],[1.63,.128,z(.545)],[1.66,.12,z(.49)]]}
      radii={[[.058,.058],[.071,.078],[.047,.065],[.020,.030],[.002,.005]]} color="#1d303d" stroke={.002} samples={36} sides={22} />
    <Sculpt points={[start,[1.34,.18,z(.34)],[1.52,.146,z(.33)],[1.63,.128,z(.465)],[1.66,.12,z(.49)]]}
      radii={[[.056,.058],[.065,.076],[.044,.060],[.018,.028],[.002,.005]]} color="#172731" stroke={.002} samples={36} sides={22} />
    <Sculpt points={[[1.30,.258,z(.52)],[1.45,.216,z(.52)],[1.58,.16,z(.51)],[1.64,.12,z(.49)]]}
      radii={[[.003,.028],[.010,.036],[.012,.025],[.001,.005]]} color="#92b0bf" stroke={0} samples={24} sides={14} />
    {Array.from({length:5},(_,i) => <Oval key={i} position={[1.24+i*.038,.201-i*.014,z(.63+i*.009)]}
      scale={[.011,.009,.012]} color="#192832" />)}
  </group>;
}

function Tail({points}) {
  const cap = points.at(-1);
  return <group>
    <Sculpt points={points} radii={points.map((_,i) => {
      const r=.118-i*.012;
      return [r,r*.88];
    })} color="#101922" stroke={.003} samples={54} sides={20} />
    {points.slice(1).map((end,i) => {
      const start = points[i];
      const radius = .172-i*.018;
      const mid = start.map((v,n) => (v+end[n])/2 + (n===1 ? .018 : 0));
      return <group key={i}>
        <Sculpt points={[start,mid,end]} radii={[[radius*.72,radius*.76],[radius,radius],[radius*.64,radius*.70]]}
          color={i%2 ? '#1a2b36' : '#263c49'} stroke={.003} samples={24} sides={20} />
        <Sculpt points={[[mid[0]-.016,mid[1]+radius*.78,mid[2]],[mid[0],mid[1]+radius*.95,mid[2]],[mid[0]+.018,mid[1]+radius*.78,mid[2]]]}
          radii={[[.003,.005],[.006,.013],[.003,.005]]} color="#7393a0" stroke={0} samples={12} sides={12} />
      </group>;
    })}
    <Sculpt points={[cap,[-.96,1.20,.111],[-.85,1.113,.117],[-.867,1.02,.12]]}
      radii={[[.080,.073],[.086,.078],[.047,.041],[.004,.008]]} color="#172531" stroke={.003} samples={26} sides={20} />
  </group>;
}

export function ScorpionModel({rig = restRig, shadows = true}) {
  return <group>
    {shadows && <Shadow position={[.04,.008,0]} width={2.85} depth={1.52} opacity={.84} />}
    {rig.legs.map((leg) => <Leg key={leg.id} leg={leg} />)}
    <Abdomen />
    <Carapace />
    <Pectines />
    {rig.claws.map((claw) => <Claw key={claw.side} claw={claw} />)}
    <Tail points={rig.tail} />
  </group>;
}
