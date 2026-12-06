import {CatmullRomCurve3,Color,Vector3} from 'three';
import {closedSweep,indexedSurface,mix,smooth,TAU} from '../../mesh.mjs';

// Each section stores x, upper/lower profile, and half-width. Origin is the rib cage.
const sections=[
  [-1.11,.049,-.059,.055],[-.91,.115,-.110,.078],[-.69,.315,-.238,.140],
  [-.36,.415,-.325,.216],[.02,.428,-.379,.246],[.40,.385,-.330,.222],
  [.68,.313,-.204,.174],[.87,.251,-.111,.127],[1.02,.219,-.019,.079],[1.11,.198,.078,.034],
];
const silhouette=new CatmullRomCurve3(sections.map(([x,top,bottom])=>new Vector3(x,top,bottom)));
const width=new CatmullRomCurve3(sections.map(([x,_,__,span])=>new Vector3(x,span,0)));
const bands=[[-.88,.071],[-.55,.094],[-.20,.111],[.20,.117],[.57,.085]];
const base=new Color('#c3ceb4'),under=new Color('#f0e4bb'),back=new Color('#718e80'),stripe=new Color('#253a3c');
const amber=new Color('#cfa065'),ink=new Color('#556e62');
export const mouthLandmark=[1.112,.142,0];

function pigment(x,y,angle){
  const side=Math.abs(Math.sin(angle));
  const value=base.clone().lerp(under,smooth(.12,-.34,y)).lerp(back,smooth(.14,.4,y)*.80);
  let pattern=0;
  for(const [center,size] of bands){
    const slope=(y-.23)*.29+.013*Math.sin(19*y+center*4);
    const taper=.48+.61*smooth(-.19,.38,y);
    const mark=1-smooth(size*taper*.71,size*taper,Math.abs(x-center-slope));
    pattern=Math.max(pattern,mark*smooth(-.26,.20,y));
  }
  const grain=Math.sin(x*110+Math.sin(angle*27)*1.02)*Math.cos(y*123+Math.sin(x*99));
  value.multiplyScalar(1+.032*grain*side);
  return value.lerp(stripe,pattern*.96);
}

export function archerBody(){
  return closedSweep(82,48,(u,angle)=>{
    const {x,y:top,z:bottom}=silhouette.getPoint(u),{y:span}=width.getPoint(u);
    const y=(top+bottom)/2+Math.cos(angle)*(top-bottom)/2;
    return [[x,y,Math.sin(angle)*span],pigment(x,y,angle)];
  },end=>{
    const [x,top,bottom]=sections[end*(sections.length-1)];
    return [[x,(top+bottom)/2,0],base];
  });
}

export function tailFlex(x,phase,effort){
  return -.177*effort*smooth(.35,-1.14,x)*Math.sin(phase+.86*x);
}

export function archerDeform(geometry,rest,{phase,effort,breath}){
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const k=i*3,x=rest[k],y=rest[k+1],z=rest[k+2];
    const pulse=1+.033*breath*smooth(.31,.69,x)*(1-smooth(.74,1.05,x));
    p.setXYZ(i,x,y,z*pulse+tailFlex(x,phase,effort));
  }
  geometry.computeVertexNormals();
  p.needsUpdate=true;
}

const finShape={
  tail:{root:[0,-.006,0],edge:[[-.41,.26,.015],[-.46,.20,0],[-.38,.08,.01],[-.32,.01,0],
    [-.39,-.103,0],[-.45,-.222,.01],[-.40,-.251,0]],fold:.12},
  dorsal:{root:[.07,0,0],edge:[[.16,.02,0],[.048,.13,0],[-.10,.24,0],[-.22,.24,0],[-.41,.10,0],
    [-.55,.018,0]],fold:.067},
  anal:{root:[.08,0,0],edge:[[.14,-.015,0],[.04,-.18,0],[-.16,-.177,0],[-.34,-.11,0],[-.49,-.02,0]],fold:.052},
  pectoral:{root:[0,0,0],edge:[[-.09,.071,.083],[-.26,.101,.165],[-.42,.045,.182],[-.43,-.058,.14],
    [-.31,-.13,.105],[-.16,-.12,.06]],fold:.046},
};
export function archerFin(name){
  const spec=finShape[name];
  const curve=new CatmullRomCurve3(spec.edge.map(a=>new Vector3(...a)));
  const vertices=[],indices=[],tints=[],along=38,across=14;
  for(let i=0;i<=along;i++){
    const u=i/along,tip=curve.getPoint(u);
    for(let j=0;j<=across;j++){
      const v=.035+.965*j/across;
      const ray=.5+.5*Math.cos(TAU*u*17+Math.sin(v*2));
      const [rx,ry,rz]=spec.root;
      const x=mix(rx+(u-.5)*.07,tip.x,v),y=mix(ry+(u-.5)*.012,tip.y,v),z=mix(rz,tip.z,v);
      vertices.push(x,y,z+spec.fold*Math.sin(Math.PI*v)*Math.sin(Math.PI*u));
      tints.push(...amber.clone().lerp(ink,.33+.32*v+.27*ray*smooth(.18,.97,v)).toArray());
      const k=i*(across+1)+j;
      if(i<along&&j<across)indices.push(k,k+across+1,k+1,k+1,k+across+1,k+across+2);
    }
  }
  return indexedSurface(vertices,indices,tints);
}
