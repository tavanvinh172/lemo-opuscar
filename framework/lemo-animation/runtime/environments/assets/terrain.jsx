import React from 'react';
import {StagePaint} from '../../art/materials.jsx';
import {Color,Float32BufferAttribute,PlaneGeometry} from 'three';
import {useGeometry} from './geometry.jsx';

export function Terrain({environment}){
  const {theme,floorBounds:[width,depth],heightAt}=environment;
  const colors={
    saltwater:['#a2ad82','#beb592','#7ca69a','#e1cea0'],
    forest:['#465b49','#7d7953','#696247','#9b9063'],
    tank:['#895f4c','#b38765','#d2a57b','#e1ba8b'],
    meadow:['#637b55','#88a266','#acaa71','#bfc080'],
  }[theme];
  const geometry=useGeometry(()=>{
    const g=new PlaneGeometry(width,depth,96,78).rotateX(-Math.PI/2);
    const p=g.attributes.position,tint=colors.map(c=>new Color(c)),values=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i);
      p.setY(i,heightAt(x,z));
      const band=.5+.24*Math.sin(x*.86+z*.93)+.14*Math.cos(x*2.2-z*1.32);
      const fleck=.62+.38*Math.sin(x*18.7+Math.sin(z*23.6))*Math.cos(z*20.1+x*6.2);
      const crest=theme==='saltwater'?Math.pow(Math.max(0,Math.sin(x*3.2+z*3.1+.9*Math.sin(z*2.8))),13):0;
      values.push(...tint[0].clone().lerp(tint[2],band*.69).lerp(tint[1],fleck*.38).lerp(tint[3],crest*.13).toArray());
    }
    g.setAttribute('color',new Float32BufferAttribute(values,3));
    g.computeVertexNormals();
    return g;
  },[environment]);
  return <mesh geometry={geometry} receiveShadow><StagePaint vertexColors/></mesh>;
}

