import {Vector3} from 'three';
import {indexedSurface,mix,smooth} from '../../mesh.mjs';
import {artColors} from './art-model.mjs';

const rows=12,columns=6;
const slots=(count,make)=>Array.from({length:count},(_,index)=>make(index/(count-1),index));

function featherRows(){
  const primary=slots(9,(u,i)=>({
    kind:'primary',width:mix(.119,.086,u), index:i,
    folded:[[-.31-.30*u,-.012-.073*u,.098-.092*u],[-.80-.132*u,-.215+.100*u,.091-.087*u]],
    open:[[-.11-.037*Math.sin(u*3),.039-.045*u,.53+.42*u],[-.73+.59*u,-.056+.065*u,.76+.61*u]],
  }));
  const secondary=slots(8,(u,i)=>({
    kind:'secondary',width:mix(.138,.124,u), index:i,
    folded:[[-.066-.41*u,.02-.117*u,.075-.048*u],[-.49-.33*u,-.177-.059*u,.110-.074*u]],
    open:[[-.041-.124*u,.036+.027*u,.12+.46*u],[-.58-.14*u,-.065+.037*u,.17+.58*u]],
  }));
  const coverts=[...secondary,...primary].flatMap((base,i)=>[.49,.69].map((length,j)=>{
    const layered=([root,tip],open)=>[
      root.map((value,k)=>k===(open?1:2)?value+.018+j*.012:value),
      root.map((value,k)=>mix(value,tip[k],length)+(k===(open?1:2)?.032+j*.012:0)),
    ];
    return {kind:'covert',width:base.width*(j?1.02:.87),index:i+j,
      folded:layered(base.folded,false),open:layered(base.open,true)};
  }));
  const shoulderCoverts=slots(8,(u,index)=>({
    kind:'covert',width:mix(.131,.103,u),index,
    folded:[[.055-.32*u,-.015-.021*u,-.052],[-.24-.31*u,-.10-.071*u,.096-.016*u]],
    open:[[.068-.27*u,-.008-.02*u,-.096+.076*u],[-.204-.28*u,.030+.027*u,.27+.19*u]],
  }));
  return [...primary,...secondary,...coverts,...shoulderCoverts];
}
const feathers=featherRows();

export function makeFeatherWing(side,look){
  const colors=artColors(look),points=[],indices=[],pigment=[];
  for(const feather of feathers){
    const start=points.length/3;
    for(let i=0;i<=rows;i++){
      const t=i/rows;
      for(let j=0;j<=columns;j++){
        const v=j*2/columns-1;
        points.push(0,0,0);
        const covert=feather.kind==='covert',primary=feather.kind==='primary';
        const band=.50+.50*Math.sin(t*39+Math.abs(v)*8+feather.index*.97);
        const dim=.10*Math.cos(feather.index*3.81)+.09*band*look.grain;
        const fill=colors.dark.clone().lerp(primary?colors.crown:colors.back,
          Math.max(.19,Math.min(1,(covert?.71:.52)+dim+.15*Math.sin(t*Math.PI))));
        fill.lerp(colors.edge,(covert?.47:.17)*smooth(.67,1,t)*(.65+.35*band));
        fill.lerp(colors.edge,(1-smooth(0,.26,Math.abs(v)))*(.12+.13*look.grain)*Math.sin(Math.PI*t));
        pigment.push(...fill.toArray());
        const k=start+i*(columns+1)+j;
        if(i<rows&&j<columns)indices.push(k,k+1,k+columns+1,k+1,k+columns+2,k+columns+1);
      }
    }
  }
  const geometry=indexedSurface(points,indices,pigment);
  geometry.userData={side,wing:look.wing,rows:feathers.length};
  updateFeatherWing(geometry,0,0);
  return geometry;
}

export function updateFeatherWing(geometry,spread,follow,featherMotion){
  const {side,wing}=geometry.userData;
  const attribute=geometry.attributes.position;
  const start=new Vector3(),tip=new Vector3(),axis=new Vector3(),normal=new Vector3(),across=new Vector3();
  let index=0;
  for(const feather of feathers){
    const distal=feather.kind==='primary';
    const delayed=featherMotion?.[feather.kind]??0;
    const ripple=(featherMotion?.ripple??0)*Math.sin(feather.index*.68);
    const extent=smooth(0,1,spread);
    const f=distal?smooth(0,1,spread*.92+.08*extent):extent;
    for(const [i,point] of [start,tip].entries()){
      const a=feather.folded[i],b=feather.open[i];
      point.set(mix(a[0],b[0],f),mix(a[1],b[1],f)+(i===1?follow*extent*(distal?.115:.037):0),
        mix(a[2],b[2]*wing,f)*side);
    }
    axis.subVectors(tip,start).normalize();
    normal.set(0,mix(.08,1,f),side*mix(1,.08,f)).normalize();
    across.crossVectors(normal,axis).normalize();
    normal.crossVectors(axis,across).normalize();
    for(let i=0;i<=rows;i++){
      const t=i/rows;
      const round=Math.sqrt(Math.max(.008,1-((Math.max(0,t-.66))/.34)**2));
      const width=feather.width*mix(.31,1,smooth(0,.24,t))*round;
      const arch=(feather.kind==='covert'?.016:.023)*Math.sin(Math.PI*t);
      const flex=extent*t*t*(delayed*(distal?.11:.076)+ripple*(distal?.038:.016));
      for(let j=0;j<=columns;j++){
        const v=j*2/columns-1;
        const span=v*width*(v>0? .57:.43);
        const crown=arch*(1-v*v)+flex;
        attribute.setXYZ(index++,
          mix(start.x,tip.x,t)+across.x*span+normal.x*crown,
          mix(start.y,tip.y,t)+across.y*span+normal.y*crown,
          mix(start.z,tip.z,t)+across.z*span+normal.z*crown);
      }
    }
  }
  attribute.needsUpdate=true;
  geometry.computeVertexNormals();
  // Three also uses this center when sorting opaque meshes with culling disabled.
  if(featherMotion)geometry.computeBoundingSphere();
}
