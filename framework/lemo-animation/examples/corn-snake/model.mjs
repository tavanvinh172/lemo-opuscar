import {BufferGeometry,CatmullRomCurve3, Color, Float32BufferAttribute, Matrix4, Quaternion, SphereGeometry, Vector3} from 'three';

export const BODY_LENGTH=2.82;
export const RINGS=448;
export const SIDES=104;

const landmarks=[
  [0,.003,.004],[.003,.042,.030],[.009,.058,.040],[.019,.069,.049],
  [.034,.081,.059],[.047,.084,.062],[.057,.076,.058],[.074,.059,.053],
  [.093,.052,.052],[.132,.061,.063],[.206,.073,.075],
  [.36,.084,.091],[.53,.087,.094],[.66,.078,.086],[.79,.064,.072],
  [.89,.039,.047],[.969,.015,.022],[1,.0016,.0035],
];
const remap=(x)=>Math.max(0,Math.min(1,x));
export const ease=(x)=>{const t=remap(x);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;

const slopes=landmarks.map((row,i)=>[1,2].map(axis=>{
  const a=landmarks[i-1], b=landmarks[i+1];
  const left=a?(row[axis]-a[axis])/(row[0]-a[0]):null;
  const right=b?(b[axis]-row[axis])/(b[0]-row[0]):null;
  return left===null?right:right===null?left:left*right<=0?0:2*left*right/(left+right);
}));
export function section(u){
  const n=landmarks.findIndex(row=>row[0]>=u);
  if(n<=0)return landmarks[n<0?landmarks.length-1:0].slice(1);
  const a=landmarks[n-1], b=landmarks[n], span=b[0]-a[0];
  const t=(u-a[0])/span, t2=t*t, t3=t2*t;
  return [1,2].map(axis=> (2*t3-3*t2+1)*a[axis]+(t3-2*t2+t)*span*slopes[n-1][axis-1]
    +(-2*t3+3*t2)*b[axis]+(t3-t2)*span*slopes[n][axis-1]);
}

const palette=Object.fromEntries(Object.entries({
  orange:'#df9750',flank:'#efb574',saddle:'#ae4a34',sideSpot:'#a55539',
  ink:'#563533',ivory:'#f0dbc0',ventral:'#3d3739',underTail:'#e4c39f',muzzle:'#f4cd93',
}).map(([key,value])=>[key,new Color(value)]));
const color=new Color(), headColor=new Color();
const TAU=Math.PI*2;
function wrap(angle){return Math.atan2(Math.sin(angle),Math.cos(angle));}
function painted(u,theta){
  const top=Math.cos(theta), phi=wrap(theta), a=Math.abs(phi);
  const feather=(edge,value,size=.035)=>ease((edge+size-value)/(2*size));
  if(u<.094){
    const crown=(u-.011)/.064;
    const spear=Math.abs(a-(.12+.69*crown));
    const cheek=Math.abs(a-1.46-.17*Math.sin(u*49));
    const jawCenter=-.34+.15*Math.sin(((u-.008)/.069)*Math.PI);
    const jaw=feather(.037,Math.abs(top-jawCenter),.024)*feather(.034,Math.abs(u-.041),.005);
    const headMark=Math.max(
      feather(.16,spear,.047)*feather(.53,Math.abs(crown-.52),.06),
      feather(.10,cheek,.045)*feather(.022,Math.abs(u-.044),.008));
    color.copy(palette.orange).lerp(palette.muzzle,feather(0,top,.15));
    color.lerp(palette.saddle,headMark*.92).lerp(palette.ink,jaw*.86);
    const nostril=Math.hypot((u-(.010+.0015*Math.sign(phi)))/.0036,(a-1.30)/.103);
    headColor.copy(color.lerp(palette.ink,.83*feather(1,nostril,.45)));
    if(u<=.067)return headColor;
  }
  if(top<-.66){
    const column=(Math.sin(theta)+.80)*3;
    const row=(u-.078)*75;
    const checker=Math.tanh(Math.sin(Math.PI*column)*3)*Math.tanh(Math.sin(Math.PI*row)*2);
    color.copy(palette.ivory).lerp(palette.ventral,.5+.5*checker);
    if(u>.92)color.lerp(a>2.65?palette.underTail:palette.ventral,ease((u-.92)/.03));
    return u<.094?color.lerp(headColor,1-ease((u-.067)/.027)):color;
  }
  const cycles=(u-.091)*22.0+.19*Math.sin(u*29)+.075*Math.sin(u*77);
  const index=Math.floor(cycles+.5);
  const phase=cycles-index;
  const skew=.084*Math.sin(phi*3.2+index*1.67)+.036*Math.sin(phi*7.2+index*.9);
  const wide=.32+.068*Math.sin(index*2.41)+.03*Math.cos(index*.76);
  const spread=1.03+.15*Math.sin(index*1.45+phi*.64);
  const saddle=Math.hypot((phase-skew)/wide,phi/spread);
  const stagger=cycles+.44+.055*Math.sin(phi*6+index*1.91);
  const side=Math.hypot((stagger-Math.round(stagger))/(.16+.035*Math.sin(index*2.12)),
    (top-.005-.10*Math.sin(index*1.8+Math.sign(phi)))/.24);
  color.copy(palette.flank).lerp(palette.orange,Math.max(0,top)*.87);
  color.lerp(palette.ink,feather(1,side,.15)).lerp(palette.sideSpot,feather(.71,side,.15));
  color.lerp(palette.ink,feather(1,saddle,.125)).lerp(palette.saddle,feather(.79,saddle,.125));
  return u<.094?color.lerp(headColor,1-ease((u-.067)/.027)):color;
}

const route=new CatmullRomCurve3([
  [-3.95,0,.40],[-3.15,0,.64],[-2.72,0,-.30],[-2.02,0,-.73],
  [-1.20,0,.37],[-.54,0,.47],[.02,0,.08],[.56,0,-.12],[1.12,0,-.12],
  [1.85,0,-.13],[2.62,0,-.13],
].map(p=>new Vector3(...p)));
route.arcLengthDivisions=2500;
const length=route.getLength();
const worldUp=new Vector3(0,1,0);
const railStart=4.90;
const inspectAt=6.05;
const endAt=7.36;

export function storyState(frame){
  const t=frame/24;
  const inspect=ease((t-3.02)/.53)*(1-ease((t-5.25)/.70));
  const advance=mix(railStart,inspectAt,ease(t/3.05));
  const exit=ease((t-6)/2.72);
  const distance=advance+(endAt-inspectAt)*exit;
  const flick=Math.max(0,1-Math.abs(t-3.88)*10,1-Math.abs(t-4.91)*10);
  return {distance,inspect,headLift:.116*inspect,flick,frame};
}

function centerAt(u,state,point){
  route.getPointAt(remap((state.distance-u*BODY_LENGTH)/length),point);
  const [,height]=section(u);
  const lift=state.headLift*(1-ease(u/.22));
  point.y=.013+height*.72+lift;
  if(state.inspect)point.z+=.033*state.inspect*Math.sin((state.frame/24-3.0)*3)*(1-ease(u/.14));
  return point;
}

const before=new Vector3();
const after=new Vector3();

export function frameAt(u,state){
  const center=centerAt(u,state,new Vector3());
  centerAt(Math.max(0,u-.0015),state,before);
  centerAt(Math.min(1,u+.0015),state,after);
  const forward=before.clone().sub(after).normalize();
  const side=new Vector3().crossVectors(forward,worldUp).normalize();
  const up=new Vector3().crossVectors(side,forward).normalize();
  return {center,forward,side,up,
    rotation:new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(forward,up,side))};
}

export function createBody(){
  const g=new BufferGeometry();
  const size=(RINGS+1)*SIDES+2;
  const positions=new Float32Array(size*3), vertexColors=new Float32Array(size*3);
  const idx=[];
  for(let i=0;i<=RINGS;i++){
    for(let j=0;j<SIDES;j++){
      const a=i*SIDES+j;
      const b=i*SIDES+(j+1)%SIDES;
      painted(i/RINGS,j/SIDES*TAU).toArray(vertexColors,a*3);
      if(i<RINGS)idx.push(a,a+SIDES,b,b,a+SIDES,b+SIDES);
      if(i===0)idx.push(size-2,a,b);
      if(i===RINGS)idx.push(size-1,b,a);
    }
  }
  palette.orange.toArray(vertexColors,(size-2)*3);
  palette.underTail.toArray(vertexColors,(size-1)*3);
  g.setAttribute('position',new Float32BufferAttribute(positions,3));
  g.setAttribute('color',new Float32BufferAttribute(vertexColors,3));
  g.setIndex(idx);
  return g;
}

const angles=Array.from({length:SIDES},(_,i)=>[Math.sin(i/SIDES*TAU),Math.cos(i/SIDES*TAU)]);
export function deformBody(g,state){
  const p=g.getAttribute('position');
  for(let i=0;i<=RINGS;i++){
    const u=i/RINGS;
    const {center,side,up}=frameAt(u,state);
    const [width,height]=section(u);
    for(let j=0;j<SIDES;j++){
      const [s,c]=angles[j];
      const w=s*width*(c<-.50?1+.23*(-c-.50):1);
      const floor=-.72;
      const jawSoftness=.065+.05*(1-ease(u/.07));
      const blend=ease((c-floor+jawSoftness)/(2*jawSoftness));
      const y=height*mix(floor,Math.max(floor,c),blend)*(i<32&&c<0?.94:1);
      p.setXYZ(i*SIDES+j,center.x+w*side.x+y*up.x,center.y+w*side.y+y*up.y,center.z+w*side.z+y*up.z);
    }
  }
  p.setXYZ(p.count-2,...frameAt(0,state).center.toArray());
  p.setXYZ(p.count-1,...frameAt(1,state).center.toArray());
  p.needsUpdate=true;
  g.computeVertexNormals();
  return g;
}

export function createEye(side){
  const geometry=new SphereGeometry(1,48,32);
  geometry.rotateX(side*Math.PI/2);
  const p=geometry.attributes.position;
  const colors=new Float32Array(p.count*3);
  const tans=['#2b2730','#ba7640','#76523f','#ce8d62','#fff4da'].map(c=>new Color(c));
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i)*side;
    const radial=Math.hypot(x-.13,y+.035);
    color.copy(tans[3]).lerp(tans[2],ease((z-.32)/.42));
    color.lerp(tans[1],ease((z-.66)/.13)*(1-ease((radial-.70)/.10)));
    color.lerp(tans[0],1-ease((radial-.36)/.11));
    const glint=Math.hypot(x-.325,y-.28);
    color.lerp(tans[4],z>0?1-ease((glint-.077)/.07):0);
    color.toArray(colors,i*3);
  }
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  geometry.deleteAttribute('uv');
  return geometry.scale(.020,.020,.012).rotateY(side*.25)
    .translate(.044,.031,side*.060);
}

export function anatomyMetrics(states){
  let minimumClearance=Infinity, maxStretch=0, minimumBodyGap=Infinity;
  const g=createBody();
  let reference=0;
  for(const state of states){
    deformBody(g,state);
    const p=g.getAttribute('position');
    for(let i=0;i<p.count;i++)minimumClearance=Math.min(minimumClearance,p.getY(i));
    const samples=Array.from({length:113},(_,i)=>frameAt(i/112,state).center);
    const span=samples.slice(1).reduce((sum,v,i)=>sum+v.distanceTo(samples[i]),0);
    if(!reference)reference=span;
    maxStretch=Math.max(maxStretch,Math.abs(span/reference-1));
    for(let a=0;a<samples.length;a++){
      for(let b=a+12;b<samples.length;b++){
        const clearance=samples[a].distanceTo(samples[b])-Math.max(...section(a/112))-Math.max(...section(b/112));
        minimumBodyGap=Math.min(minimumBodyGap,clearance);
      }
    }
  }
  g.dispose();
  return {minimumClearance,maxRelativeLengthChange:maxStretch,minimumNonAdjacentCenterEnvelopeGap:minimumBodyGap};
}
