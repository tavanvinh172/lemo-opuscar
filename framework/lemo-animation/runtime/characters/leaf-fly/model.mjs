import {Color} from 'three';
import {closedSweep,indexedSurface,mix,smooth} from '../../mesh.mjs';

const shade=new Color('#52322b'),copper=new Color('#b97f52'),cream=new Color('#efd094');
export const flyFeet=Object.freeze([
  [.18,0,.16],[.00,0,.21],[-.18,0,.16],[.18,0,-.16],[.00,0,-.21],[-.18,0,-.16],
]);

export function flyBody(){
  return closedSweep(42,34,(u,angle)=>{
    const x=mix(-.33,.27,u);
    const abdomen=.102*Math.sin(Math.PI*smooth(-.34,-.037,x))**.64;
    const thorax=.118*Math.exp(-(((x-.015)/.113)**2));
    const head=.084*Math.exp(-(((x-.20)/.082)**2));
    const span=.014+Math.max(abdomen,thorax,head);
    const ridge=.91+.08*Math.sin((x+.33)*51)**2*smooth(-.013,-.26,x);
    const color=shade.clone().lerp(copper,.45+.28*Math.cos(angle)+.18*ridge);
    color.lerp(cream,.28*smooth(-.1,.19,x)*smooth(.15,.95,Math.cos(angle)));
    return [[x,.117+.043*u+Math.cos(angle)*span*ridge,Math.sin(angle)*span],color];
  },end=>[[end?.27:-.33,.117+.043*end,0],shade]);
}

export function wingGeometry(){
  const vertices=[],indices=[],colors=[];
  const pale=new Color('#f0dba1'),burnt=new Color('#b38b62');
  const rings=26,rows=16;
  for(let i=0;i<=rings;i++){
    const u=i/rings;
    for(let j=0;j<=rows;j++){
      const v=j*2/rows-1;
      const width=.012+.108*sinShape(u);
      const x=-.081-.193*u+width*v,y=.162+.071*Math.sin(Math.PI*u)*(1-v*v);
      const z=.052+.382*u;
      const edge=Math.abs(v)**5;
      const veins=Math.max(0,1-Math.abs(v)*15)+.68*Math.pow(.5+.5*Math.cos(u*32+Math.abs(v)*4),16);
      vertices.push(x,y,z);
      colors.push(...pale.clone().lerp(burnt,Math.min(.82,.38*edge+.43*veins)).toArray());
      const k=i*(rows+1)+j;
      if(i<rings&&j<rows)indices.push(k,k+rows+1,k+1,k+1,k+rows+1,k+rows+2);
    }
  }
  return indexedSurface(vertices,indices,colors);
}
const sinShape=u=>Math.sin(Math.PI*u)**.76;
