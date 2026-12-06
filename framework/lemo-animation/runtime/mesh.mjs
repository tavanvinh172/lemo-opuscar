import {BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Vector3} from 'three';

export const TAU = Math.PI * 2;
export const mix = (a,b,t) => a+(b-a)*t;
export const smooth = (a,b,t) => {
  const x=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return x*x*(3-2*x);
};

/** Cubic Hermite through a table of [x, ...columns], so a profile can be sampled at any x. */
export function profileTable(rows){
  const xs=rows.map(row=>row[0]),last=xs.length-1;
  return x=>{
    if(x<=xs[0])return rows[0].slice(1);
    if(x>=xs[last])return rows[last].slice(1);
    let i=0;while(x>xs[i+1])i++;
    const x0=xs[i],x1=xs[i+1],span=x1-x0,t=(x-x0)/span;
    const before=Math.max(0,i-1),after=Math.min(last,i+2);
    return rows[i].slice(1).map((value,k)=>{
      const next=rows[i+1][k+1],previous=rows[before][k+1],following=rows[after][k+1];
      const m0=(next-previous)/(x1-xs[before])*span,m1=(following-value)/(xs[after]-x0)*span;
      const t2=t*t,t3=t2*t;
      return (2*t3-3*t2+1)*value+(t3-2*t2+t)*m0+(-2*t3+3*t2)*next+(t3-t2)*m1;
    });
  };
}

export function indexedSurface(positions,indices,colors){
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  if(colors)geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Ring winding assumes the spine runs toward +X, Y at angle zero.
export function closedSweep(rings,sides,sample,cap){
  const positions=[], colors=[], indices=[];
  for(let i=0;i<=rings;i++){
    for(let j=0;j<sides;j++){
      const [point,color]=sample(i/rings,TAU*j/sides);
      positions.push(...point);colors.push(color.r,color.g,color.b);
      const a=i*sides+j,b=i*sides+(j+1)%sides;
      if(i<rings)indices.push(a,b,a+sides,b,b+sides,a+sides);
    }
  }
  for(const end of [0,1]){
    const [point,color]=cap(end);
    const tip=positions.length/3;
    positions.push(...point);colors.push(color.r,color.g,color.b);
    for(let j=0;j<sides;j++){
      const a=end*rings*sides+j,b=end*rings*sides+(j+1)%sides;
      indices.push(tip,end?a:b,end?b:a);
    }
  }
  return indexedSurface(positions,indices,colors);
}

/** A closed tube along a polyline in any direction; parallel transport keeps the rings from twisting. */
export function tubeSweep(points,rings,sides,radiusAt,tintAt){
  const curve=new CatmullRomCurve3(points.map(point=>new Vector3(...point)));
  const centers=Array.from({length:rings+1},(_,i)=>curve.getPoint(i/rings));
  const frames=[];
  let previous,normal;
  for(let i=0;i<=rings;i++){
    const tangent=centers[Math.min(rings,i+1)].clone().sub(centers[Math.max(0,i-1)]).normalize();
    if(!normal){
      const axis=Math.abs(tangent.z)<.85?new Vector3(0,0,1):new Vector3(0,1,0);
      normal=axis.addScaledVector(tangent,-axis.dot(tangent)).normalize();
    }else{
      const binormal=new Vector3().crossVectors(previous,tangent),turn=binormal.length();
      if(turn>1e-7)normal.applyAxisAngle(binormal.divideScalar(turn),Math.atan2(turn,previous.dot(tangent)));
    }
    previous=tangent;
    frames.push({normal:normal.clone(),side:new Vector3().crossVectors(tangent,normal)});
  }
  return closedSweep(rings,sides,(u,angle)=>{
    const i=Math.round(u*rings),{normal:up,side}=frames[i],radius=radiusAt(u);
    return [centers[i].clone().addScaledVector(up,radius*Math.cos(angle))
      .addScaledVector(side,radius*Math.sin(angle)).toArray(),tintAt(u,angle)];
  },end=>[centers[end*rings].toArray(),tintAt(end,0)]);
}
