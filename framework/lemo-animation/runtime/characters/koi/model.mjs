import {CatmullRomCurve3,Color,Vector3} from 'three';
import {closedSweep,indexedSurface,profileTable,smooth} from '../../mesh.mjs';

const TAU=Math.PI*2;
const section=profileTable([
  [-0.92,-0.020,0.014,0.011],
  [-0.88,-0.020,0.040,0.032],
  [-0.74,-0.016,0.096,0.078],
  [-0.54,-0.006,0.156,0.126],
  [-0.28,0.006,0.212,0.172],
  [0.02,0.014,0.236,0.192],
  [0.30,0.017,0.230,0.184],
  [0.56,0.012,0.186,0.148],
  [0.76,0.004,0.120,0.096],
  [0.88,0.000,0.062,0.050],
  [0.94,0.006,0.022,0.017],
]);
const nose=0.94,tailRoot=-0.92,bodyLength=nose-tailRoot;

const colors={
  kohaku:{white:new Color('#f5eedf'),cream:new Color('#e9ddc5'),red:new Color('#d9552b'),
    redDeep:new Color('#b83f22'),sheen:new Color('#fff9ec'),fin:new Color('#f0ddc6'),
    finEdge:new Color('#fff4e4'),finRay:new Color('#de8f68')},
  showa:{white:new Color('#f1ead9'),cream:new Color('#e3d8c1'),red:new Color('#cf4a29'),
    redDeep:new Color('#a9361e'),ink:new Color('#1d1e1c'),inkSoft:new Color('#353730'),
    sheen:new Color('#f8f1e2'),fin:new Color('#5b5247'),finEdge:new Color('#d9cdb7'),finRay:new Color('#2b2a26')},
  ogon:{white:new Color('#e3bd69'),cream:new Color('#cf9f45'),red:new Color('#f2d993'),
    redDeep:new Color('#a8752c'),sheen:new Color('#fff0b8'),fin:new Color('#d3a34e'),
    finEdge:new Color('#f7e3a8'),finRay:new Color('#9b6c2a')},
};

function blob(x,y,z,centre,radius,soft=.18){
  const [cx,cy,cz]=centre,[rx,ry,rz]=radius;
  const ex=(x-cx)/rx,ey=(y-cy)/ry,ez=(z-cz)/rz;
  const ang=Math.atan2(ey,ex);
  const wob=1+.10*Math.sin(ang*2+cz*8+cx*5)+.05*Math.sin(ang*4+cx*9+1.7);
  const d=Math.hypot(ex,ey,ez)*wob;
  return 1-smooth(1-soft,1,d);
}

function baseTint(pattern,x,y,z,cy,hh){
  const {white,cream,red,redDeep,ink,inkSoft,sheen}=colors[pattern];
  const top=(y-cy)/Math.max(1e-5,hh);
  const mottle=value=>Math.sin(value*19+x*7)*.5+.5;
  if(pattern==='ogon'){
    const light=white.clone().lerp(cream,smooth(-.15,.9,top)*.55);
    const rib=Math.pow(.5+.5*Math.cos((x*26+Math.sin(top*8)*.8)*Math.PI),8)*
      smooth(-.4,.5,top)*(1-smooth(.7,1,x));
    return light.lerp(sheen,rib*.46);
  }
  let tint=white.clone().lerp(cream,Math.max(0,-top)*.16+Math.max(0,top)*.07);
  tint.lerp(sheen,.04*mottle(y));
  if(pattern==='kohaku'){
    let patch=0;
    patch=Math.max(patch,blob(x,y,z,[.45,.100,.00],[.300,.190,.360]));
    patch=Math.max(patch,blob(x,y,z,[-.10,.060,.010],[.240,.170,.330]));
    patch=Math.max(patch,blob(x,y,z,[-.60,.010,.020],[.100,.100,.250]));
    const fleck=Math.max(0,Math.sin(x*17.1+z*11.7+1.3))**9*.22;
    tint.lerp(red.clone().lerp(redDeep,.24+.2*mottle(x)),Math.min(1,patch*1.02+fleck*patch));
  }else{
    let redPatch=0;
    redPatch=Math.max(redPatch,blob(x,y,z,[.40,.100,.01],[.260,.180,.340]));
    redPatch=Math.max(redPatch,blob(x,y,z,[-.28,.050,-.01],[.210,.160,.310]));
    redPatch=Math.max(redPatch,blob(x,y,z,[-.62,.000,.02],[.110,.100,.250]));
    tint.lerp(red.clone().lerp(redDeep,.30),redPatch*.96);
    let sumi=0;
    sumi=Math.max(sumi,blob(x,y,z,[.30,.150,.06],[.150,.130,.250]));
    sumi=Math.max(sumi,blob(x,y,z,[-.30,.110,-.06],[.190,.150,.270]));
    sumi=Math.max(sumi,blob(x,y,z,[-.70,-.020,.00],[.120,.110,.250]));
    sumi=Math.max(sumi,blob(x,y,z,[.76,-.020,.07],[.090,.100,.190]));
    tint.lerp(ink.clone().lerp(inkSoft,.35*mottle(x)),sumi);
  }
  return tint;
}

function swayAt(v,pose){
  const weight=Math.pow(1-smooth(.04,.90,v),1.35);
  return Math.sin((pose.phase??0)-v*3.55)*(pose.bend??.10)*weight;
}

export function koiSwayAt(x,pose){
  return swayAt((x-tailRoot)/bodyLength,pose);
}

function flipWinding(geometry){
  const index=geometry.index.array;
  for(let i=0;i<index.length;i+=3){
    const next=index[i+1];
    index[i+1]=index[i+2];
    index[i+2]=next;
  }
  geometry.index.needsUpdate=true;
  geometry.computeVertexNormals();
  return geometry;
}

export function koiBody(pose={},pattern='kohaku'){
  const geometry=closedSweep(88,40,(u,angle)=>{
    const v=1-u;
    const x=tailRoot+bodyLength*v;
    const [cy,hh,hw]=section(x);
    const top=Math.cos(angle),side=Math.sin(angle);
    const y=cy+hh*top+.004*Math.sin(v*13);
    const z=hw*side+swayAt(v,pose);
    return [[x,y,z],baseTint(pattern,x,y,z,cy,hh)];
  },end=>{
    const v=end?1:0;
    const x=end?nose+.002:tailRoot-.002;
    const [cy]=section(x);
    return [[x,cy,swayAt(v,pose)],baseTint(pattern,x,cy+.01,0,cy,.05)];
  });
  return flipWinding(geometry);
}

const ribCounts={tail:34,dorsal:26,anal:18,pectoral:16,pelvic:10};

function finColor(pattern,u,v,name){
  const profile=colors[pattern];
  const ribs=ribCounts[name]??18;
  const ray=Math.pow(.5+.5*Math.cos(v*Math.PI*ribs),5);
  const tint=profile.fin.clone().lerp(profile.finEdge,.14+.74*u);
  tint.lerp(profile.finRay,ray*(1-u*.35)*.55);
  tint.lerp(profile.red,u<.18?.22*(1-u/.18):0);
  return tint;
}

function membrane({rootA,rootB,edge,bulge,pattern,name,curveSegments=46,rows=18}){
  const rim=new CatmullRomCurve3(edge.map(point=>new Vector3(...point)),false,'centripetal');
  const a=new Vector3(...rootA),b=new Vector3(...rootB);
  const positions=[],tints=[],indices=[];
  const stride=curveSegments+1,sheet=(rows+1)*stride;
  for(const layer of [-1,1]){
    for(let i=0;i<=rows;i++){
      const u=i/rows;
      for(let j=0;j<=curveSegments;j++){
        const v=j/curveSegments;
        const root=a.clone().lerp(b,v),end=rim.getPoint(v);
        const point=root.lerp(end,u);
        const cup=Math.sin(Math.PI*u)*Math.sin(Math.PI*v)*bulge;
        const thickness=.0035+Math.sin(Math.PI*u)*.006;
        point.z+=cup+layer*thickness;
        positions.push(point.x,point.y,point.z);
        const tint=finColor(pattern,u,v,name);
        tints.push(tint.r,tint.g,tint.b);
        if(i<rows&&j<curveSegments){
          const index=layer===1?0:sheet;
          const p=index+i*stride+j,q=p+stride;
          if(layer===1)indices.push(p,q,p+1,p+1,q,q+1);
          else indices.push(p,p+1,q,p+1,q+1,q);
        }
      }
    }
  }
  const edgeIndex=(p,q)=>indices.push(p,q,p+sheet,q,q+sheet,p+sheet);
  for(let j=0;j<curveSegments;j++)edgeIndex(j,j+1);
  for(let j=0;j<curveSegments;j++){edgeIndex(rows*stride+j+1,rows*stride+j);}
  for(let i=0;i<rows;i++){edgeIndex((i+1)*stride,i*stride);edgeIndex(i*stride+curveSegments,(i+1)*stride+curveSegments);}
  return indexedSurface(positions,indices,tints);
}

const finSpecs={
  tail:{
    rootA:[-.89,.050,0],rootB:[-.89,-.050,0],
    edge:[[-.90,.055,0],[-1.12,.200,0],[-1.46,.265,0],[-1.34,.120,0],[-1.30,0,0],
      [-1.34,-.120,0],[-1.46,-.265,0],[-1.12,-.200,0],[-.90,-.055,0]],
    bulge:.012,
  },
  dorsal:{
    rootA:[.58,.158,0],rootB:[-.54,.112,0],
    edge:[[.58,.185,0],[.42,.292,0],[.12,.342,0],[-.18,.318,0],[-.42,.244,0],[-.57,.150,0]],
    bulge:.009,
  },
  anal:{
    rootA:[-.26,-.166,0],rootB:[-.70,-.086,0],
    edge:[[-.26,-.180,0],[-.34,-.252,0],[-.52,-.286,0],[-.68,-.244,0],[-.74,-.150,0]],
    bulge:.008,
  },
};

function sideFin(name,side,phase){
  const flutter=Math.sin(phase*.8+(side>0?0:.7))*.04;
  if(name==='pectoral'){
    return {
      rootA:[.35,-.040,side*.135],rootB:[.35,-.040,side*.135],
      edge:[[.26,-.080,side*(.195+flutter)],[.07,-.142,side*.235],[-.12,-.160,side*.215],
        [-.17,-.090,side*.155],[-.03,-.026,side*.138]],
      bulge:-.026*side,
    };
  }
  return {
    rootA:[.24,-.152,side*.048],rootB:[.24,-.152,side*.048],
    edge:[[.18,-.246,side*(.072+flutter)], [.04,-.292,side*.086],
      [-.02,-.212,side*.070],[.09,-.154,side*.052]],
    bulge:-.012*side,
  };
}

export function koiFin(name,pose={},pattern='kohaku',side=1){
  const spec=name==='pectoral'||name==='pelvic'?sideFin(name,side,pose.phase??0):finSpecs[name];
  return membrane({...spec,pattern,name});
}

export const koiParts=['body','tail','dorsal','anal','pectoral1','pectoral-1','pelvic1','pelvic-1'];

export const koiEyes=[-1,1].flatMap(side=>[
  {at:[.658,.060,side*.146],size:[.031,.030,.017],color:'#f7e8c4'},
  {at:[.668,.060,side*.158],size:[.021,.022,.010],color:'#171714'},
  {at:[.676,.071,side*.165],size:[.006,.006,.003],color:'#fff7de'},
]);

export function koiFinRotation(name,pose={}){
  const phase=pose.phase??0,speed=pose.speed??.6,spread=pose.finSpread??1;
  if(name==='tail')return [0,.20*Math.sin(phase-.7)*(.5+speed)*.35,0];
  if(name.startsWith('pectoral')){
    const side=name.endsWith('-1')?-1:1;
    return [.22*spread*Math.sin(phase+side*.8),.20*spread*Math.cos(phase*.9),0];
  }
  if(name.startsWith('pelvic'))return [0,0,.06*Math.sin(phase*.7)];
  return [0,0,0];
}
