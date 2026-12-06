import {indexedSurface} from './mesh.mjs';

const finite=(value,name)=>{if(!Number.isFinite(value))throw new Error(name+' must be a finite number');return value;};
const point=(value,name)=>{
  if(!Array.isArray(value)||value.length!==3||!value.every(Number.isFinite))throw new Error(name+' must be [x,y,z] of finite numbers');
  return value;
};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const length=a=>Math.sqrt(dot(a,a));

export function sdSphere(p,center,radius){
  point(p,'p');point(center,'center');finite(radius,'radius');
  if(radius<=0)throw new Error('radius must be positive');
  return length(sub(p,center))-radius;
}

// Approximate ellipsoid distance (Quilez); exact enough near the surface, which is all the mesher needs.
export function sdEllipsoid(p,center,radii){
  point(p,'p');point(center,'center');point(radii,'radii');
  if(radii.some(r=>r<=0))throw new Error('radii must be positive');
  const q=sub(p,center);
  const k0=length([q[0]/radii[0],q[1]/radii[1],q[2]/radii[2]]);
  const k1=length([q[0]/(radii[0]*radii[0]),q[1]/(radii[1]*radii[1]),q[2]/(radii[2]*radii[2])]);
  if(k1===0)return -Math.min(...radii);
  return k0*(k0-1)/k1;
}

export function sdCapsule(p,a,b,radius){
  point(p,'p');point(a,'a');point(b,'b');finite(radius,'radius');
  if(radius<=0)throw new Error('radius must be positive');
  const pa=sub(p,a),ba=sub(b,a);
  const l2=dot(ba,ba);
  if(l2===0)return length(pa)-radius;
  const h=Math.min(1,Math.max(0,dot(pa,ba)/l2));
  return length([pa[0]-ba[0]*h,pa[1]-ba[1]*h,pa[2]-ba[2]*h])-radius;
}

export function sdRoundCone(p,a,b,r1,r2){
  point(p,'p');point(a,'a');point(b,'b');finite(r1,'r1');finite(r2,'r2');
  if(r1<=0||r2<=0)throw new Error('radii must be positive');
  const ba=sub(b,a),pa=sub(p,a);
  const l2=dot(ba,ba);
  if(l2===0)return length(pa)-Math.max(r1,r2);
  const rr=r1-r2,a2=l2-rr*rr,il2=1/l2;
  const y=dot(pa,ba),z=y-l2;
  const w=[pa[0]*l2-ba[0]*y,pa[1]*l2-ba[1]*y,pa[2]*l2-ba[2]*y];
  const x2=dot(w,w),y2=y*y*l2,z2=z*z*l2;
  const k=Math.sign(rr)*rr*rr*x2;
  if(Math.sign(z)*a2*z2>k)return Math.sqrt(x2+z2)*il2-r2;
  if(Math.sign(y)*a2*y2<k)return Math.sqrt(x2+y2)*il2-r1;
  return (Math.sqrt(x2*a2*il2)+y*rr)*il2-r1;
}

// Polynomial smooth minimum: fills the crease between two surfaces within distance k.
export function smin(a,b,k){
  finite(a,'a');finite(b,'b');finite(k,'k');
  if(k<=0)throw new Error('k must be positive');
  const h=Math.max(k-Math.abs(a-b),0)/k;
  return Math.min(a,b)-h*h*k*.25;
}

const cornerOffsets=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
const cornerEdges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];

export function surfaceNets(density,{bounds,resolution}){
  if(typeof density!=='function')throw new Error('density must be a function');
  const [lo,hi]=bounds??[];
  point(lo,'bounds[0]');point(hi,'bounds[1]');
  const dims=resolution??[];
  if(dims.length!==3||!dims.every(n=>Number.isInteger(n)&&n>=2))throw new Error('resolution must be three integers >= 2');
  if(hi[0]<=lo[0]||hi[1]<=lo[1]||hi[2]<=lo[2])throw new Error('bounds must be increasing');
  const [nx,ny,nz]=dims,sx=nx+1,sy=ny+1,sz=nz+1;
  const step=[(hi[0]-lo[0])/nx,(hi[1]-lo[1])/ny,(hi[2]-lo[2])/nz];
  const values=new Float32Array(sx*sy*sz);
  let cursor=0;
  for(let k=0;k<sz;k++)for(let j=0;j<sy;j++)for(let i=0;i<sx;i++){
    const value=density([lo[0]+i*step[0],lo[1]+j*step[1],lo[2]+k*step[2]]);
    finite(value,'density value');
    values[cursor++]=value;
  }
  const cellIndex=new Int32Array(nx*ny*nz).fill(-1);
  const positions=[];
  const cornerValues=new Float32Array(8);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const base=i+sx*(j+sy*k);
    let mask=0;
    for(let c=0;c<8;c++){
      const [cx,cy,cz]=cornerOffsets[c];
      const value=values[base+cx+sx*(cy+sy*cz)];
      cornerValues[c]=value;
      if(value<0)mask|=1<<c;
    }
    if(mask===0||mask===255)continue;
    let px=0,py=0,pz=0,count=0;
    for(const [a,b] of cornerEdges){
      const va=cornerValues[a],vb=cornerValues[b];
      if((va<0)===(vb<0))continue;
      const t=va/(va-vb);
      const [ax,ay,az]=cornerOffsets[a],[bx,by,bz]=cornerOffsets[b];
      px+=ax+(bx-ax)*t;py+=ay+(by-ay)*t;pz+=az+(bz-az)*t;count++;
    }
    cellIndex[i+nx*(j+ny*k)]=positions.length/3;
    positions.push(lo[0]+(i+px/count)*step[0],lo[1]+(j+py/count)*step[1],lo[2]+(k+pz/count)*step[2]);
  }
  const stride=[1,sx,sx*sy],indices=[];
  const quad=[];
  for(let k=0;k<sz;k++)for(let j=0;j<sy;j++)for(let i=0;i<sx;i++){
    const at=[i,j,k];
    for(let a=0;a<3;a++){
      const u=(a+1)%3,v=(a+2)%3;
      if(at[a]>dims[a]-1||at[u]<1||at[u]>dims[u]-1||at[v]<1||at[v]>dims[v]-1)continue;
      const s=i+sx*(j+sy*k),v0=values[s],v1=values[s+stride[a]];
      if((v0<0)===(v1<0))continue;
      quad.length=0;
      for(const [du,dv] of [[-1,-1],[0,-1],[0,0],[-1,0]]){
        const c=[at[0],at[1],at[2]];c[u]+=du;c[v]+=dv;
        const index=cellIndex[c[0]+nx*(c[1]+ny*c[2])];
        if(index<0){quad.length=0;break;}
        quad.push(index);
      }
      if(!quad.length)continue;
      for(const [p,q,r] of [[0,1,2],[0,2,3]]){
        const A=quad[p],B=quad[q],C=quad[r];
        const ax=positions[B*3]-positions[A*3],ay=positions[B*3+1]-positions[A*3+1],az=positions[B*3+2]-positions[A*3+2];
        const bx=positions[C*3]-positions[A*3],by=positions[C*3+1]-positions[A*3+1],bz=positions[C*3+2]-positions[A*3+2];
        const nx_=ay*bz-az*by,ny_=az*bx-ax*bz,nz_=ax*by-ay*bx;
        const centre=[(positions[A*3]+positions[B*3]+positions[C*3])/3,(positions[A*3+1]+positions[B*3+1]+positions[C*3+1])/3,
          (positions[A*3+2]+positions[B*3+2]+positions[C*3+2])/3];
        const g=gradient(density,centre,Math.min(...step)*.5);
        if(nx_*g[0]+ny_*g[1]+nz_*g[2]<0)indices.push(A,C,B);else indices.push(A,B,C);
      }
    }
  }
  return {positions,indices};
}

function gradient(density,p,h){
  return [
    density([p[0]+h,p[1],p[2]])-density([p[0]-h,p[1],p[2]]),
    density([p[0],p[1]+h,p[2]])-density([p[0],p[1]-h,p[2]]),
    density([p[0],p[1],p[2]+h])-density([p[0],p[1],p[2]-h]),
  ];
}

export function sdfSurface(density,{bounds,resolution,color}){
  const {positions,indices}=surfaceNets(density,{bounds,resolution});
  let colors;
  if(color){
    colors=[];
    for(let i=0;i<positions.length;i+=3){
      const tint=color([positions[i],positions[i+1],positions[i+2]]);
      colors.push(tint.r,tint.g,tint.b);
    }
  }
  return indexedSurface(positions,indices,colors);
}
