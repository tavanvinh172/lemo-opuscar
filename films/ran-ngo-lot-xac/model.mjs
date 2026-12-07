import {BufferGeometry, Color, Float32BufferAttribute, Vector3} from 'three';
import {createBody, createEye, deformBody, ease, RINGS, SIDES} from '../../framework/lemo-animation/runtime/characters/corn-snake/model.mjs';
import {bone, section, shedAnchor, shedDrape} from './motion.mjs';

export const looks = {
  A: {name: 'Hổ phách', tint: '#ed9954', stain: '#993c29', headWidth: 1.04, headHeight: 1.01, eye: 1.03},
  B: {name: 'Hồng quế', tint: '#e9b9a7', stain: '#9e5567', border:'#5a3d53', headWidth: 1.15, headHeight: 1.05, eye: 1.10},
  B02: {name: 'Hồng quế', tint: '#e9b9a7', stain: '#9e5567', border:'#5a3d53', headWidth: 1.145, headHeight: 1.145, eye: 1.15, rounded: true},
  C: {name: 'Mật ong', tint: '#f1ce78', stain: '#a26c38', border:'#715035', headWidth: .90, headHeight: .89, eye: .94},
};
export function profileGeometry(art) {
  const g = createBody();
  const coords = new Float32Array(g.attributes.position.count * 2);
  const base = g.attributes.color.array.slice();
  const tint = new Color(art.tint), stain = new Color(art.stain);
  const edge = new Color(art.border ?? art.stain);
  const shade = new Color();
  for (let i = 0; i < (RINGS + 1) * SIDES; i++) {
    const u = Math.floor(i / SIDES) / RINGS, a = (i % SIDES) / SIDES;
    coords[i * 2] = u;
    coords[i * 2 + 1] = (a + .5) % 1;
    shade.fromArray(base, i * 3);
    if (Math.cos(a * Math.PI * 2) > -.63 || u < .09) {
      if (art === looks.A) {
        const pigment = shade.r - shade.g;
        const mixed = (pigment > .235 ? stain : tint).clone().multiplyScalar(.48 + shade.r);
        shade.lerp(mixed, pigment > .235 ? .43 : .31);
      } else {
        const dark = 1 - ease((shade.g - .15) / .19);
        const core = ease((shade.r - .13) / .27);
        const mixed = tint.clone().lerp(edge.clone().lerp(stain,core),dark);
        mixed.multiplyScalar(.88 + .21 * shade.g + .055 * Math.sin(u * 113 + a * 11));
        shade.lerp(mixed, art === looks.B || art === looks.B02 ? .86 : .90);
      }
    }
    shade.toArray(base, i * 3);
  }
  g.setAttribute('scaleUV', new Float32BufferAttribute(coords, 2));
  return {g, base};
}

export function updateCoat(g, base, pose, art, cloud, peeled, materialWear = cloud) {
  deformBody(g, pose);
  const p = g.attributes.position;
  const colors = g.attributes.color;
  const v = new Vector3();
  for (let ring = 0; ring <= RINGS; ring++) {
    const u = ring / RINGS;
    const skull = 1 - ease((u - .035) / .049);
    const wear = peeled === undefined ? materialWear : ease((u - peeled + .013) / .026) * .89;
    const local = skull > 0 ? bone(pose, u) : null;
    for (let angle = 0; angle < SIDES; angle++) {
      const i = ring * SIDES + angle;
      if (local) {
        v.fromBufferAttribute(p, i).sub(local.center);
        const muzzle = art.rounded ? Math.sin(Math.PI * ease(u/.031)) : 0;
        const up = v.dot(local.up);
        const w = v.dot(local.side) * ((art.headWidth - 1) * skull - muzzle * .036);
        const jaw = art.rounded ? (pose.jawPulse ?? 0) * (1 - ease((u - .026) / .059)) : 0;
        const h = up * ((art.headHeight - 1) * skull + muzzle * .139) - jaw * .0035 * ease(-up/.035);
        v.add(local.center).addScaledVector(local.side, w).addScaledVector(local.up, h);
        p.setXYZ(i, v.x, v.y, v.z);
      }
      const r = base[i * 3], b = base[i * 3 + 1], c = base[i * 3 + 2];
      const grey = .21 * r + .72 * b + .07 * c;
      colors.setXYZ(i, r * (1 - .49 * wear) + (.016 + grey * .40) * wear,
        b * (1 - .42 * wear) + (.025 + grey * .26) * wear,
        c * (1 - .37 * wear) + (.041 + grey * .37) * wear);
    }
  }
  p.needsUpdate = true;
  colors.needsUpdate = true;
  if (art.headWidth !== 1 || art.headHeight !== 1) g.computeVertexNormals();
}

export function sleeveGeometry(amount, pose, seconds) {
  const rings = 160, sides = 36;
  const positions = [], colors = [], indices = [];
  const exterior = new Color('#c9bfa8'), inside = new Color('#ede0bd'), fold = new Color('#a49171');
  const rim = bone(pose, Math.min(1, amount)).center;
  const up = new Vector3(0,1,0);
  for (let i = 0; i <= rings; i++) {
    const u = i / rings;
    const overall = u * Math.max(.015, amount);
    const tip = shedDrape.getPointAt(overall);
    const direction = shedDrape.getTangentAt(overall);
    const side = new Vector3().crossVectors(direction, up).normalize();
    const link = 1 - ease(u * 29);
    tip.addScaledVector(new Vector3().subVectors(rim, shedAnchor), link * (1 - ease((amount - .966) / .033)));
    const [bodyWidth, bodyHeight] = section(Math.max(.03, amount));
    const pinch = ease(u * 18) * (1 - .16 * Math.sin(u * 12));
    const wrinkle = 1 + .115 * Math.sin(u * 199 + seconds * 3.1) * (1 - ease(u * 3)) + .13 * Math.cos(u * 138);
    const collar = .014 * Math.exp(-u * 136);
    const taper = 1 - ease((amount - .92) / .08) * .79 * link;
    const width = (bodyWidth * (1 - pinch) + .062 * pinch + collar) * taper * wrinkle;
    const height = (bodyHeight * (1 - pinch) + .023 * pinch + collar) * taper * wrinkle;
    for (let j = 0; j < sides; j++) {
      const a = j * Math.PI * 2 / sides;
      const th = a + u * 4.9 + .11 * Math.sin(u * 28);
      const wave = 1 + .13 * Math.sin(a * 5 + u * 42) + .08 * Math.cos(a * 9 - u * 57);
      const point = tip.clone().addScaledVector(side, width * Math.sin(th) * wave);
      point.y = Math.max(.006, point.y + height * Math.cos(th) * wave);
      positions.push(...point.toArray());
      const reticulation = .50 + .34 * Math.cos(u * 320 + Math.sin(a * 9) * .7) + .10 * Math.cos(j * 1.7 + i);
      exterior.clone().lerp(inside, .26 + .44 * Math.cos(th) ** 2)
        .lerp(fold, Math.max(0, .68 - reticulation)).toArray(colors, colors.length);
      const k = i * sides + j, next = i * sides + (j + 1) % sides;
      if (i < rings) indices.push(k, next, k + sides, next, next + sides, k + sides);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions,3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function eyeGeometry(side, art, cloud) {
  const geometry = createEye(side);
  const colors = geometry.attributes.color;
  const point = new Vector3();
  const cloudy = new Color('#a1b5cb');
  const irisTint = new Color('#c2784e');
  const iris = new Color();
  for (let i = 0; i < colors.count; i++) {
    iris.setRGB(colors.getX(i), colors.getY(i), colors.getZ(i));
    const shine = ease((iris.g - .37) * 2.19);
    point.fromBufferAttribute(geometry.attributes.position, i);
    if(art.rounded) {
      const angle = Math.atan2(point.y - .031,point.x - .045);
      const rad = Math.hypot((point.x-.046)*.94,point.y-.030);
      const ring = ease((rad-.005)/.004) * (1-ease((rad-.016)/.004));
      iris.lerp(irisTint,ring * (.16 + .08 * Math.cos(angle * 17 + rad*214)));
      iris.multiplyScalar(1 - .15 * ease((rad-.014)/.007));
    }
    const capTint = .65 + .25 * Math.cos((point.y - .032) * 62) + .17 * shine;
    const fog = cloud * (.83 - .51 * shine);
    iris.setRGB(iris.r * (1 - fog) + cloudy.r * capTint * fog, iris.g * (1 - fog) + cloudy.g * capTint * fog,
      iris.b * (1 - fog) + cloudy.b * capTint * fog);
    colors.setXYZ(i, iris.r, iris.g, iris.b);
  }
  geometry.translate(-.044, -.031, -side * .06).scale(art.eye, art.eye, art.eye)
    .translate(.044, (art.rounded ? .033 : .031) * art.headHeight, side * (.06 * art.headWidth + (art.rounded ? .005 : 0)));
  return geometry;
}
