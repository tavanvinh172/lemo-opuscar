import {CatmullRomCurve3,Color,Group,Mesh,MeshBasicMaterial,SphereGeometry,Vector3} from 'three';
import {closedSweep,indexedSurface,mix,smooth} from '../../runtime/mesh.mjs';

const color=(value)=>new Color(value);
const base=color('#ed6a22'),upper=color('#b43722'),belly=color('#ffac5c');
const ink=color('#34272c'),white=color('#fff2db'),finOrange=color('#e65d2a');
const sections=[
  [-1.02,.047,.053,-.031],[-.91,.112,.083,-.024],[-.75,.196,.120,-.022],
  [-.53,.287,.155,-.006],[-.27,.368,.192,.017],[.03,.394,.216,.027],
  [.31,.367,.223,.012],[.58,.298,.199,-.029],[.77,.203,.144,-.065],
  [.91,.100,.088,-.081],[.95,.040,.041,-.076],
];
const spine=new CatmullRomCurve3(sections.map(([x,h,w])=>new Vector3(x,h,w)));
const makeTint=(x,a,y)=>{
  const side=Math.sin(a), top=Math.cos(a);
  const shade=base.clone().lerp(upper,smooth(.10,1,top)).lerp(belly,smooth(.12,1,-top)*.78);
  const bars=[
    [x+.929-.025*top,.074],
    [x+.194+.153*(1-top*top)-.061*top,.108+.035*(1-top*top)],
    [x-.436+.048*top+.10*top*top,.107+.020*top],
  ];
  for(const [at,width] of bars){
    shade.lerp(ink,1-smooth(width,width+.030,Math.abs(at)));
    shade.lerp(white,1-smooth(width-.034,width-.008,Math.abs(at)));
  }
  if(x>.79)shade.lerp(ink,(1-smooth(.008,.021,Math.abs(y+.125+.045*(x-.83))))*
    smooth(.79,.84,x)*Math.abs(side)*.80);
  if(x>.21&&x<.36){
    const seam=.29-.24*(y+.02)**2;
    shade.lerp(upper,(1-smooth(.005,.016,Math.abs(x-seam)))*smooth(.01,.18,Math.abs(side))*
      (1-smooth(.17,.235,Math.abs(y+.04)))*.67);
  }
  return shade;
};

export function body(){
  return closedSweep(352,144,(u,a)=>{
    const {x,y:h,z:w}=spine.getPoint(u);
    const center=mix(-.031,-.076,smooth(.65,1,u))+.056*Math.sin(Math.PI*u);
    const y=center+h*Math.cos(a);
    return [[x,y,w*Math.sin(a)],makeTint(x,a,y)];
  },end=>[end?[.956,-.076,0]:[-1.023,-.031,0],end?base:white]);
}

// Each fin is a curved membrane with a fuller root, rounded margin, and radiating ribs.
function fin(root,edge,bulge){
  const points=edge.map(p=>new Vector3(...p));
  const rim=new CatmullRomCurve3(points);
  const origin=new Vector3(...root);
  const positions=[],colors=[],indices=[];
  const across=44, radial=20;
  for(let layer=0;layer<2;layer++){
    for(let i=0;i<=across;i++){
      const v=i/across;
      const end=rim.getPoint(v);
      for(let j=0;j<=radial;j++){
        const u=j/radial;
        const p=origin.clone().lerp(end,.018+.982*u);
        p.z+=bulge*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)+(layer===0?1:-1)*.009*Math.sin(Math.PI*u);
        positions.push(p.x,p.y,p.z);
        const ribs=.11*(.5+.5*Math.cos(v*82))*smooth(.24,1,u);
        const tint=finOrange.clone().lerp(base,.37+ribs).lerp(ink,smooth(.84,1,u)*.94);
        colors.push(tint.r,tint.g,tint.b);
        if(i<across&&j<radial){
          const a=layer*(across+1)*(radial+1)+i*(radial+1)+j,b=a+radial+1;
          indices.push(...(layer===0?[a,b,a+1,a+1,b,b+1]:[a,a+1,b,a+1,b+1,b]));
        }
      }
    }
  }
  return indexedSurface(positions,indices,colors);
}

export function parts(){
  const geometries=[{name:'body', geometry:body()}];
  const add=(name,at,edge,bulge)=>{
    const geometry=fin([0,0,0],edge,bulge);
    geometries.push({name,at,geometry});
  };
  add('tail',[-.97,-.026,0],[[-.05,-.06,0],[-.30,-.255,0],[-.54,-.19,0],[-.62,0,0],[-.52,.20,0],[-.27,.252,0],[-.05,.058,0]],.018);
  add('dorsal',[-.26,.29,0],[[-.66,-.148,0],[-.47,.078,0],[-.29,.176,0],[-.09,.177,0],[.07,.247,0],[.24,.267,0],[.38,.215,0],[.56,.052,0]],.010);
  add('anal',[-.41,-.25,0],[[-.44,.11,0],[-.38,-.093,0],[-.27,-.19,0],[-.09,-.17,0],[.16,-.06,0]],.009);
  for(const side of [-1,1]){
    add('pectoral'+side,[.25,-.075,side*.18],[[.07,.04,0],[-.13,.011,.10*side],[-.30,-.055,.145*side],[-.28,-.17,.11*side],[-.15,-.20,.074*side],[-.036,-.049,.02*side]],.04*side);
    add('pelvic'+side,[.17,-.28,side*.072],[[.02,.035,0],[-.078,-.11,.04*side],[-.23,-.18,.064*side],[-.20,-.066,.039*side],[-.095,.01,0]],.015*side);
  }
  return geometries;
}

export const eyes=[-1,1].flatMap(side=>[
  {at:[.592,.059,.180*side],size:[.087,.086,.039],color:'#673b29'},
  {at:[.613,.062,.207*side],size:[.067,.066,.024],color:'#d08549'},
  {at:[.625,.061,.225*side],size:[.051,.057,.015],color:'#292732'},
  {at:[.642,.088,.238*side],size:[.016,.014,.005],color:'#fff5da'},
]);

export function poseAt(frame){
  const t=frame/24;
  const leave=smooth(0,1.4,t),back=smooth(2.9,5.88,t);
  const turn=smooth(1.32,2.95,t);
  return {x:-1.13+2.05*leave-2.27*back,y:.28+.13*Math.sin(t*1.7)-.52*smooth(4.11,5.85,t),z:.11+.48*Math.sin(Math.PI*turn)-.24*smooth(4.37,5.9,t),
    yaw:Math.PI*turn-.14,roll:.05*Math.sin(t*6),t,speed:.65+.35*Math.sin(t*2)**2};
}
export function finRotation(name,pose){
  if(name==='tail')return [0,.47*pose.speed*Math.sin(pose.t*10-1),0];
  if(name.startsWith('pectoral'))return [.19*Math.sin(pose.t*10+Number(name.slice(8))),.30*Math.sin(pose.t*8),0];
  return [0,0,0];
}
export function snapshot(){
  const group=new Group();
  for(const part of parts()){
    const mesh=new Mesh(part.geometry,new MeshBasicMaterial({vertexColors:true,side:2}));
    mesh.name=part.name;
    if(part.at)mesh.position.set(...part.at);
    group.add(mesh);
  }
  for(const item of eyes){
    const eye=new Mesh(new SphereGeometry(1,28,18),new MeshBasicMaterial({color:item.color}));
    eye.position.set(...item.at);eye.scale.set(...item.size);group.add(eye);
  }
  return group;
}
