import React,{useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {Color,Object3D,Vector3} from 'three';
import {useMatteSurface} from '../../art/surface.jsx';
import {leafGeometry} from './surfaces.mjs';
import {seededRandom} from './layout.mjs';

const leaves=['#194c41','#7da75b'];

export function canopyCard(palette=leaves,seed=0){
  const card=leafGeometry({shape:'broad',palette,seed});
  const p=card.attributes.position,n=card.attributes.normal;
  const normal=new Vector3(),curve=new Vector3();
  for(let i=0;i<p.count;i++){
    curve.set(1.34*p.getX(i),.8*(p.getY(i)-.43),.71+p.getZ(i)).normalize();
    normal.fromBufferAttribute(n,i).lerp(curve,.63).normalize();
    n.setXYZ(i,normal.x,normal.y,normal.z);
  }
  return card;
}

export function CanopyCluster({position,scale=1,seed=0,count=27,palette=leaves,spread=1,time=0,shade=.77}){
  const ref=useRef();
  const geom=useMemo(()=>canopyCard(palette,seed),[palette,seed]);
  const mat=useMatteSurface({type:'leaf',doubleSided:true});
  const samples=useMemo(()=>{
    const random=seededRandom(seed);
    return Array.from({length:count},(_,i)=>{
      const angle=i*2.399963+random()*.53,rank=(i+.5)/count;
      const radius=spread*Math.sqrt(rank)*(.61+random()*.33);
      const size=.32+random()*.47;
      return {position:[Math.cos(angle)*radius,.36*(1-rank)+.19*(random()-.5),Math.sin(angle)*radius*.81],
        scale:[size*.84,size,size],angles:[.47+random()*.89,angle,.64*(random()-.5)],light:shade*(.65+.44*random())};
    });
  },[seed,count,spread,shade]);
  useLayoutEffect(()=>{
    const mesh=ref.current,node=new Object3D(),tint=new Color();
    samples.forEach((sample,i)=>{
      node.position.set(...sample.position);node.rotation.set(...sample.angles);node.scale.set(...sample.scale);
      node.updateMatrix();
      mesh.setMatrixAt(i,node.matrix);mesh.setColorAt(i,tint.setScalar(sample.light));
    });
    mesh.instanceMatrix.needsUpdate=true;
    mesh.instanceColor.needsUpdate=true;
  },[samples]);
  useEffect(()=>()=>geom.dispose(),[geom]);
  return <group position={position} scale={scale} rotation={[0,.029*Math.sin(time*1.5+seed),.022*Math.sin(time*1.2+seed)]}>
    <instancedMesh key={count} ref={ref} args={[geom,mat,count]} frustumCulled={false} dispose={null}/>
  </group>;
}
