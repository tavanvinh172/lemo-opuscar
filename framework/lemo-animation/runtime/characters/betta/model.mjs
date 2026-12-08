import {BufferAttribute,BufferGeometry,CatmullRomCurve3,Color,Vector3} from 'three';
import {bettaBend} from './behaviors.mjs';

const profile=[
  [-.59,-.015,.018,.015],[-.49,-.012,.069,.048],[-.33,-.007,.135,.082],
  [-.10,0,.195,.119],[.13,.008,.219,.143],[.31,.007,.187,.127],
  [.46,-.017,.132,.091],[.55,-.04,.081,.056],[.62,-.041,.032,.031],[.649,-.041,.002,.003],
];
const palette={back:new Color('#192b42'),flank:new Color('#277479'),warm:new Color('#a64946'),
  belly:new Color('#bc6556'),light:new Color('#78af9d'),head:new Color('#713d4e'),
  blue:new Color('#58c0b6'),fin:new Color('#a74653'),edge:new Color('#d68569'),vein:new Color('#774054')};

function interpolate(a,b,c,d,t){
  return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
}

function section(x){
  const i=profile.findIndex((row,j)=>j>0&&x<=row[0])-1;
  const k=Math.max(0,i<0?profile.length-2:i);
  const a=profile[Math.max(0,k-1)],b=profile[k],c=profile[k+1],d=profile[Math.min(k+2,profile.length-1)];
  const t=(x-b[0])/(c[0]-b[0]);
  return [1,2,3].map(j=>interpolate(a[j],b[j],c[j],d[j],t));
}

const finProfiles={
  tail:{roots:[[-.49,.063,0],[-.54,-.062,0]],edge:[[-.75,.19,0],[-.94,.286,0],[-1.10,.24,0],[-1.16,.09,0],[-1.17,-.08,0],[-1.10,-.24,0],[-.93,-.282,0],[-.73,-.15,0]]},
  dorsal:{roots:[[.16,.19,0],[-.49,.060,0]],edge:[[.09,.232,0],[.012,.388,0],[-.20,.411,0],[-.36,.344,0],[-.50,.24,0],[-.54,.102,0]]},
  anal:{roots:[[.25,-.156,0],[-.52,-.054,0]],edge:[[.18,-.184,0],[.04,-.26,0],[-.20,-.33,0],[-.41,-.34,0],[-.62,-.26,0],[-.58,-.128,0]]},
  pelvic:{roots:[[.33,-.117,.071],[.22,-.161,.075]],edge:[[.28,-.22,.11],[.16,-.43,.13],[.084,-.45,.141],[.14,-.33,.12],[.19,-.206,.1]]},
  pectoral:{roots:[[.275,-.03,.106],[.206,-.092,.102]],edge:[[.129,.018,.153],[-.035,-.047,.225],[-.105,-.111,.236],[-.018,-.148,.18],[.137,-.127,.136]]},
};
const curves=Object.fromEntries(Object.entries(finProfiles).map(([key,spec])=>[key,
  new CatmullRomCurve3(spec.edge.map(p=>new Vector3(...p)),false,'centripetal')]));

function coloredGeometry(vertices,colors,indices){
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new BufferAttribute(new Float32Array(vertices),3));
  geometry.setAttribute('color',new BufferAttribute(new Float32Array(colors),3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function bettaBody(pose){
  const vertices=[],colors=[],indices=[];
  const rings=83,sides=42;
  for(let i=0;i<=rings;i++){
    const u=i/rings,x=profile[0][0]+(profile.at(-1)[0]-profile[0][0])*u;
    const [mid,height,width]=section(x);
    for(let j=0;j<sides;j++){
      const a=j/sides*Math.PI*2,top=Math.cos(a),side=Math.sin(a);
      const y=mid+height*top,z=width*side+bettaBend(x,pose);
      const flank=palette.flank.clone().lerp(palette.warm,Math.max(0,-top)*.56+.16*Math.cos(u*19+a*2));
      const crown=flank.lerp(top>0?palette.back:palette.belly,Math.abs(top)**2*.80);
      const tile=Math.cos(u*149+Math.sin(a*14)*1.58)*Math.cos(a*27);
      const scales=Math.max(0,tile)**7*(1-Math.max(0,u-.66)*2.7)*(.29+.26*Math.abs(side));
      crown.lerp(palette.light,scales).lerp(palette.head,Math.max(0,u-.64)*1.68);
      vertices.push(x,y,z); colors.push(crown.r,crown.g,crown.b);
    }
  }
  for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){
    const a=i*sides+j,b=i*sides+(j+1)%sides;
    indices.push(a,b,a+sides,b,b+sides,a+sides);
  }
  for(const end of [0,rings]){
    const start=end*sides,cap=vertices.length/3;
    const x=end===0?profile[0][0]-.001:profile.at(-1)[0]+.001;
    vertices.push(x,profile[end===0?0:profile.length-1][1],bettaBend(x,pose));
    colors.push(palette.head.r,palette.head.g,palette.head.b);
    for(let j=0;j<sides;j++){
      const next=start+(j+1)%sides;
      indices.push(...(end===0?[cap,next,start+j]:[cap,start+j,next]));
    }
  }
  return coloredGeometry(vertices,colors,indices);
}

export function bettaFin(name,pose,side=1){
  const {roots}=finProfiles[name],curve=curves[name],vertices=[],colors=[],indices=[];
  const ribs=name==='tail'?68:46,rows=10,stride=ribs+1,sheet=(rows+1)*stride;
  for(const shell of [-1,1])for(let i=0;i<=rows;i++)for(let j=0;j<=ribs;j++){
    const u=i/rows,v=j/ribs,edge=curve.getPoint(v),root=roots[0].map((value,k)=>value+(roots[1][k]-value)*v);
    const x=root[0]+(edge.x-root[0])*u,y=root[1]+(edge.y-root[1])*u;
    const ray=Math.pow(.5+.5*Math.cos(v*Math.PI*(name==='tail'?45:32)),5);
    const curl=Math.sin(pose.phase-u*4-v*2)*u*u*(name==='pectoral'?.080:.044);
    const z=side*(root[2]+(edge.z-root[2])*u+curl*pose.effort)+bettaBend(x,pose);
    const tint=palette.fin.clone().lerp(palette.back,Math.sin(Math.PI*(v*.88+.09))*.39)
      .lerp(palette.vein,ray*(1-u*.29)*.65).lerp(palette.edge,Math.max(0,u-.77)*3.1);
    if(name==='tail'||name==='dorsal')tint.lerp(palette.blue,Math.sin(Math.PI*u)*(.44+.17*Math.cos(v*8))*(1-ray*.48));
    const thickness=.004+Math.sin(u*Math.PI)*.013;
    vertices.push(x,y,z+shell*thickness*.5);colors.push(tint.r,tint.g,tint.b);
  }
  for(const offset of [0,sheet])for(let i=0;i<rows;i++)for(let j=0;j<ribs;j++){
    const a=offset+i*stride+j,b=a+stride;
    indices.push(...(offset?[a,b,a+1,a+1,b,b+1]:[a,a+1,b,a+1,b+1,b]));
  }
  const edge=(a,b)=>indices.push(a,b,a+sheet,b,b+sheet,a+sheet);
  for(let j=0;j<ribs;j++){edge(j,j+1);edge(rows*stride+j+1,rows*stride+j);}
  for(let i=0;i<rows;i++){edge((i+1)*stride,i*stride);edge(i*stride+ribs,(i+1)*stride+ribs);}
  return coloredGeometry(vertices,colors,indices);
}
