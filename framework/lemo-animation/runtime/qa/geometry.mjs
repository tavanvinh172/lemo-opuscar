import {Box3,Matrix4,Triangle,Vector3} from 'three';

function forEachFace(geometry,visit,matrix){
  const positions=geometry.getAttribute('position'),index=geometry.getIndex();
  const count=index?.count??positions.count;
  const tri=new Triangle();
  const vertices=[tri.a,tri.b,tri.c];
  for(let face=0;face<count/3;face++){
    for(let j=0;j<3;j++){
      const i=face*3+j;
      vertices[j].fromBufferAttribute(positions,index?index.getX(i):i);
      if(matrix)vertices[j].applyMatrix4(matrix);
    }
    visit(tri,face);
  }
}
export function triangleAreas(geometry,{minimum=1e-9,matrix}={}){
  let faces=0, belowMinimum=0, invalid=0, minimumArea=Infinity, maximumArea=0;
  forEachFace(geometry,tri=>{
    faces++;
    const area=tri.getArea();
    if(!Number.isFinite(area)){invalid++;return;}
    belowMinimum+=Number(area<minimum);
    minimumArea=Math.min(minimumArea,area);
    maximumArea=Math.max(maximumArea,area);
  },matrix);
  return {faces,belowMinimum,invalid,minimumArea:Number.isFinite(minimumArea)?minimumArea:null,maximumArea,threshold:minimum};
}

function edges(t){
  return [new Vector3().subVectors(t.b,t.a),new Vector3().subVectors(t.c,t.b),new Vector3().subVectors(t.a,t.c)];
}
function intersects(a,b,epsilon){
  const ea=edges(a), eb=edges(b);
  const na=new Vector3().crossVectors(ea[0],ea[1]), nb=new Vector3().crossVectors(eb[0],eb[1]);
  if(na.lengthSq()===0||nb.lengthSq()===0)return false;
  const axes=[na,nb];
  for(const e of ea){
    axes.push(new Vector3().crossVectors(e,na));
    for(const f of eb)axes.push(new Vector3().crossVectors(e,f));
  }
  for(const f of eb)axes.push(new Vector3().crossVectors(f,nb));
  for(const axis of axes){
    const length=axis.length();
    if(length===0)continue;
    axis.divideScalar(length);
    const ra=[axis.dot(a.a),axis.dot(a.b),axis.dot(a.c)];
    const rb=[axis.dot(b.a),axis.dot(b.b),axis.dot(b.c)];
    if(Math.max(...ra)<Math.min(...rb)-epsilon||Math.max(...rb)<Math.min(...ra)-epsilon)return false;
  }
  return true;
}
function makeTree(faces){
  const bounds=new Box3();
  for(const face of faces)bounds.union(face.bounds);
  if(faces.length<=12)return {bounds,faces};
  const extent=bounds.getSize(new Vector3());
  const axis=extent.x>extent.y?(extent.x>extent.z?'x':'z'):(extent.y>extent.z?'y':'z');
  faces.sort((a,b)=>a.center[axis]-b.center[axis]);
  const mid=Math.floor(faces.length/2);
  return {bounds,left:makeTree(faces.slice(0,mid)),right:makeTree(faces.slice(mid))};
}
function overlap(a,b,epsilon){
  return a.max.x>=b.min.x-epsilon&&b.max.x>=a.min.x-epsilon&&a.max.y>=b.min.y-epsilon&&
    b.max.y>=a.min.y-epsilon&&a.max.z>=b.min.z-epsilon&&b.max.z>=a.min.z-epsilon;
}

// The result describes intersecting surfaces. Use a separate signed gap or
// containment measure for closed objects that could be entirely inside others.
export function meshIntersections(a,b,{matrixA,matrixB,epsilon=1e-8,maxHits=Infinity}={}){
  a.computeBoundingBox();b.computeBoundingBox();
  const boundsOf=(geom,matrix)=>matrix?geom.boundingBox.clone().applyMatrix4(matrix):geom.boundingBox;
  if(!overlap(boundsOf(a,matrixA),boundsOf(b,matrixB),epsilon))return {hits:0,candidates:0,truncated:false};
  const faces=[];
  forEachFace(b,(tri,face)=>{
    const value=tri.clone(),bounds=new Box3().setFromPoints([value.a,value.b,value.c]);
    faces.push({tri:value,face,bounds,center:bounds.getCenter(new Vector3())});
  },matrixB);
  const tree=makeTree(faces);
  let hits=0,candidates=0;
  const faceBounds=new Box3();
  function traverse(tri,node){
    if(hits>=maxHits||!overlap(faceBounds,node.bounds,epsilon))return;
    if(node.faces){
      for(const face of node.faces){
        if(hits>=maxHits)break;
        if(!overlap(faceBounds,face.bounds,epsilon))continue;
        candidates++;
        if(intersects(tri,face.tri,epsilon))hits++;
      }
    }else{
      traverse(tri,node.left);
      traverse(tri,node.right);
    }
  }
  forEachFace(a,tri=>{
    if(hits>=maxHits)return;
    faceBounds.setFromPoints([tri.a,tri.b,tri.c]);
    traverse(tri,tree);
  },matrixA);
  return {hits,candidates,truncated:hits>=maxHits};
}

export function contactMetrics(samples){
  if(!samples.length)throw new Error('Contact measurements require samples');
  let penetration=0,maxStanceGap=0,maxStanceDrift=0,stanceSamples=0;
  const previous=new Map();
  for(const {id,frame,position,gap,stance} of samples){
    if(!Number.isFinite(gap)||![2,3].includes(position.length)||!position.every(Number.isFinite))
      throw new Error('Invalid contact sample');
    const [x,y,z=0]=position;
    penetration=Math.max(penetration,-gap);
    if(stance){
      stanceSamples++;
      maxStanceGap=Math.max(maxStanceGap,gap);
      const before=previous.get(id);
      if(before?.stance&&frame===before.frame+1){
        maxStanceDrift=Math.max(maxStanceDrift,Math.hypot(x-before.x,y-before.y,z-before.z));
      }
    }
    previous.set(id,{frame,x,y,z,stance});
  }
  return {samples:samples.length,stanceSamples,penetration,maxStanceGap,maxStanceDrift};
}

export function deformationMetrics(rest,poses,edges){
  if(!poses.length||!edges.length)throw new Error('Deformation measurements require poses and edges');
  const lengths=points=>edges.map(([a,b])=>Math.hypot(...points[a].map((n,i)=>n-points[b][i])));
  const baseline=lengths(rest);
  if(baseline.some(n=>!Number.isFinite(n)||n<=0))throw new Error('Invalid reference edge');
  let maxStrain=0;
  for(const points of poses){
    const distances=lengths(points);
    distances.forEach((length,i)=>{
      if(!Number.isFinite(length))throw new Error('Invalid deformed edge');
      maxStrain=Math.max(maxStrain,Math.abs(length/baseline[i]-1));
    });
  }
  return {poses:poses.length,edges:edges.length,maxStrain};
}

export function clearance(geometry,heightAt,matrix=new Matrix4()){
  const surface=geometry.getAttribute('position'),p=new Vector3();
  let minimum=Infinity;
  for(let i=0;i<surface.count;i++){
    p.fromBufferAttribute(surface,i).applyMatrix4(matrix);
    minimum=Math.min(minimum,p.y-heightAt(p.x,p.z));
  }
  return minimum;
}
