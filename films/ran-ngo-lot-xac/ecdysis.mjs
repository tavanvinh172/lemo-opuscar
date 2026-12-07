import {BufferGeometry, Color, Float32BufferAttribute, Vector3} from 'three';
import {ease} from '../../framework/lemo-animation/runtime/characters/corn-snake/model.mjs';
import {bone, section, settle, shedAnchor, shedDrape} from './motion.mjs';

const normalUp = new Vector3(0,1,0);
const pearl = new Color('#d7decb');
const tan = new Color('#ab997b');
const film = new Color('#eee5c7');
const paint = new Color();
const TAU = 2*Math.PI;
export const filmCutoff = .009;

export function evertedSkin({pose, amount, t}) {
  const rings = 148, sides = 44;
  const points = [], colors = [], uv = [], index = [];
  const attached = 1 - ease((amount-.966)/.033);
  const rim = bone(pose,amount);
  const skull = 1 - ease((amount-.035)/.049);
  const [w,h] = section(amount);
  const width = w * (1 + .145*skull);
  const height = h * (1 + .145*skull);
  const away = shedDrape.getPointAt(.075).sub(shedAnchor).normalize();
  const skinU = Math.max(filmCutoff,amount);
  const crowd = Array.from({length:28},(_,j) => {
    const u = amount+(1-amount)*j/27;
    const {center}=bone(pose,u);
    return {center,r:Math.max(...section(u))};
  });
  let previousSide = rim.side;
  for (let i=0;i<=rings;i++) {
    const u = i/rings;
    const elongation = settle(u*skinU);
    // Wrinkles are indexed by the amount of real skin already freed. A short cuff
    // carries a few bends instead of compressing the entire pattern into the lip.
    const unfolded = elongation * shedDrape.getLength();
    const lean = 1 - ease(unfolded/.141);
    const laid = shedDrape.getPointAt(elongation);
    const drag = shedDrape.getTangentAt(elongation);
    const anchor = rim.center.clone().lerp(shedAnchor,1-attached);
    const turning = Math.sin(Math.PI*ease(unfolded/.10))**2 * Math.min(.015,unfolded*.44) * attached;
    const center = laid.lerp(anchor,lean).addScaledVector(rim.forward,turning);
    const s = new Vector3().crossVectors(drag,normalUp).normalize();
    if(s.dot(previousSide)<0)s.negate();
    s.lerp(rim.side,lean*attached).normalize();
    previousSide=s;
    const up = normalUp.clone().lerp(rim.up,lean*attached).normalize();
    const tissueWave = Math.sin(unfolded*32+1.8*Math.sin(unfolded*8.5))*.12 + Math.sin(unfolded*9.2+.73)*.17;
    const taper = .56 + .44*ease(u/.20);
    const hood = ease((u-.83)/.12)*.018;
    const lateral = (.057 + .010*Math.cos(u*15) + hood) * (1+tissueWave) * taper;
    const huddle = (.008 + .008*Math.sin(unfolded*4.7+1)**2 + .006*Math.sin(unfolded*17.5)**2) * taper;
    const lift = .010 * Math.sin((t*24-u*29)*6) * Math.sin(Math.PI*u) * lean*attached;
    const fold = .005*(.42+.58*Math.sin(Math.PI*ease(unfolded/.078))**2)*lean;
    const radialWidth = lateral*(1-lean*attached)+(width+.0035)*lean*attached+fold;
    const radialHeight = huddle*(1-lean*attached)+(height+.0043)*lean*attached+fold;
    const free = ease((unfolded-.051)/.147) * attached;
    let clearanceCenter = center.z;
    for (const {center:body,r} of crowd) {
      const xGap = Math.abs(body.x-center.x);
      if(xGap < r+.075 && center.z>body.z-.07) {
        const separation = (r+.035)*Math.sqrt(Math.max(0,1-(xGap/(r+.076))**2));
        clearanceCenter = Math.max(clearanceCenter,body.z + separation);
      }
    }
    center.z += free * Math.min(.16,clearanceCenter-center.z);
    center.y = Math.max(center.y, radialHeight * .60 + .006) + lift;
    center.addScaledVector(away,free*.022);
    for (let j=0;j<=sides;j++) {
      const v = j/sides;
      const a = v*TAU;
      const theta = a + (1-lean)*(.46*Math.sin(unfolded*8.1)+unfolded*.55);
      const scallop = 1 + .10*(1-lean)*Math.sin(theta*5+unfolded*33) + .08*(1-lean)*Math.cos(theta*9-unfolded*14);
      const tuck = Math.max(-.72,Math.cos(theta));
      const vertex = center.clone().addScaledVector(s,radialWidth*Math.sin(theta)*scallop).addScaledVector(up,radialHeight*tuck*scallop);
      if(free > .45 || attached<.45) vertex.y = Math.max(.003,vertex.y);
      points.push(...vertex.toArray());
      const stain = .16+.24*Math.sin(u*13.4+Math.sin(a*8)*1.4)**2;
      paint.copy(pearl).lerp(tan,stain).lerp(film,lean*.38+.13*Math.cos(a)**2);
      paint.toArray(colors,colors.length);
      uv.push(1-u*skinU,v);
      const row=sides+1;
      const k=i*row+j;
      if(i<rings && j<sides) index.push(k,k+1,k+row,k+1,k+row+1,k+row);
    }
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(points,3));
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
