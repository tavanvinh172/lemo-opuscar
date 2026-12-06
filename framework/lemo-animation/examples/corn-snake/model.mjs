import {BufferGeometry,CatmullRomCurve3, Color, Float32BufferAttribute, Matrix4, Quaternion, Vector3} from 'three';

export const BODY_LENGTH=2.82;
export const RINGS=448;
export const SIDES=80;

const landmarks=[
  [0,.025,.019],[.009,.049,.031],[.017,.065,.040],[.030,.079,.051],[.047,.091,.057],
  [.064,.079,.049],[.083,.056,.041],[.118,.057,.053],[.206,.071,.066],
  [.36,.086,.075],[.53,.088,.077],[.66,.078,.070],[.79,.064,.058],
  [.89,.039,.037],[.969,.015,.020],[1,.0016,.0035],
];
const remap=(x)=>Math.max(0,Math.min(1,x));
export const ease=(x)=>{const t=remap(x);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;

export function section(u){
  const n=landmarks.findIndex(row=>row[0]>=u);
  if(n<=0)return landmarks[n<0?landmarks.length-1:0].slice(1);
  const a=landmarks[n-1],b=landmarks[n];
  const t=ease((u-a[0])/(b[0]-a[0]));
  return [mix(a[1],b[1],t),mix(a[2],b[2],t)];
}

const palette=Object.fromEntries(Object.entries({
  orange:'#df9750',flank:'#efb574',saddle:'#ae4a34',sideSpot:'#a55539',
  ink:'#563533',ivory:'#f0dbc0',ventral:'#3d3739',underTail:'#e4c39f',muzzle:'#f4cd93',
}).map(([key,value])=>[key,new Color(value)]));
const color=new Color();
const TAU=Math.PI*2;
function wrap(angle){return Math.atan2(Math.sin(angle),Math.cos(angle));}
function painted(u,theta){
  const top=Math.cos(theta), width=Math.abs(Math.sin(theta));
  if(u<.074){
    const crown=(u-.014)/.054;
    const dist=Math.abs(wrap(theta));
    const center=.69*Math.max(0,crown);
    const spear=Math.abs(dist-center)<.17+.085*crown;
    const cheek=Math.abs(dist-1.43)<.094+u*.90&&u>.023;
    const jaw=u>.007&&u<.061&&Math.abs(top+.23+.08*Math.sin(u*36))<.048;
    if(jaw)return palette.ink;
    if((spear&&crown>=0&&crown<=1.13&&top>.33)||cheek)return palette.saddle;
    return top<-.10?palette.muzzle:palette.orange;
  }
  if(top<-.62){
    const lanes=Math.floor((Math.sin(theta)+.8)*3);
    const rows=Math.floor((u-.075)*78);
    if(u>.92)return width>.22&&width<.47?palette.ventral:palette.underTail;
    return (lanes+rows)%2===0 ? palette.ventral : palette.ivory;
  }
  const cycles=(u-.092)*22.2+.14*Math.sin(u*33);
  const phase=cycles-Math.floor(cycles+.5);
  const saddle=Math.pow(Math.abs(phase)/.325,4)+Math.pow(Math.abs(wrap(theta))/.99,4);
  if(saddle<1)return saddle<.59?palette.saddle:palette.ink;
  const stagger=phase+.45-Math.floor(phase+.95);
  const side=Math.pow(stagger/.195,2)+Math.pow((top-.025)/.245,2);
  if(side<1)return side<.57?palette.sideSpot:palette.ink;
  return color.copy(palette.flank).lerp(palette.orange,Math.max(0,top)*.87);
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
      const y=height*Math.max(-.72,c);
      p.setXYZ(i*SIDES+j,center.x+w*side.x+y*up.x,center.y+w*side.y+y*up.y,center.z+w*side.z+y*up.z);
    }
  }
  p.setXYZ(p.count-2,...frameAt(0,state).center.toArray());
  p.setXYZ(p.count-1,...frameAt(1,state).center.toArray());
  p.needsUpdate=true;
  g.computeVertexNormals();
  return g;
}

export const mouthPartSpecs=[
  ...[-1,1].flatMap(side=>[
    {name:'eye-ink',at:[.009,.028,side*.067],size:[.025,.023,.024],color:'#633833'},
    {name:'iris',at:[.011,.030,side*.081],size:[.018,.017,.012],color:'#c58642'},
    {name:'round-pupil',at:[.014,.030,side*.091],size:[.011,.011,.006],color:'#24232a'},
    {name:'eye-glint',at:[.017,.036,side*.095],size:[.004,.004,.003],color:'#fff8df'},
    {name:'nostril',at:[.095,.014,side*.043],size:[.007,.004,.0035],color:'#8c563c'},
  ]),
];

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
