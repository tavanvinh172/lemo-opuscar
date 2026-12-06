import {BufferGeometry, Float32BufferAttribute} from 'three';

export const TAU = Math.PI * 2;
export const mix = (a,b,t) => a+(b-a)*t;
export const smooth = (a,b,t) => {
  const x=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return x*x*(3-2*x);
};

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
