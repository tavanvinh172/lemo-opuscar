import fs from 'node:fs';
import zlib from 'node:zlib';

export function decodePng(file){
  const buffer=fs.readFileSync(file);
  if(buffer.toString('ascii',1,4)!=='PNG')throw new Error('Not a PNG: '+file);
  let offset=8,width=0,height=0,bitDepth=0,colorType=0;
  const chunks=[];
  while(offset<buffer.length){
    const length=buffer.readUInt32BE(offset);
    const type=buffer.toString('ascii',offset+4,offset+8);
    const data=buffer.subarray(offset+8,offset+8+length);
    if(type==='IHDR'){
      width=data.readUInt32BE(0);height=data.readUInt32BE(4);
      bitDepth=data[8];colorType=data[9];
    } else if(type==='IDAT')chunks.push(data);
    offset+=12+length;
  }
  if(bitDepth!==8||(colorType!==2&&colorType!==6))throw new Error('Unsupported PNG format');
  const channels=colorType===6?4:3,stride=width*channels;
  const raw=zlib.inflateSync(Buffer.concat(chunks));
  const pixels=Buffer.alloc(stride*height);
  let previous=Buffer.alloc(stride);
  for(let y=0;y<height;y++){
    const filter=raw[y*(stride+1)];
    const line=raw.subarray(y*(stride+1)+1,(y+1)*(stride+1));
    const row=Buffer.alloc(stride);
    for(let x=0;x<stride;x++){
      const left=x>=channels?row[x-channels]:0;
      const up=previous[x];
      const corner=x>=channels?previous[x-channels]:0;
      let value=line[x];
      if(filter===1)value+=left;
      else if(filter===2)value+=up;
      else if(filter===3)value+=(left+up)>>1;
      else if(filter===4){
        const estimate=left+up-corner;
        const distanceLeft=Math.abs(estimate-left),distanceUp=Math.abs(estimate-up),distanceCorner=Math.abs(estimate-corner);
        value+=distanceLeft<=distanceUp&&distanceLeft<=distanceCorner?left:distanceUp<=distanceCorner?up:corner;
      } else if(filter!==0)throw new Error('Unknown PNG filter '+filter);
      row[x]=value&255;
    }
    row.copy(pixels,y*stride);
    previous=row;
  }
  return {width,height,channels,data:pixels};
}

export function stats(image,roi){
  const [x,y,width,height]=roi;
  if(x<0||y<0||x+width>image.width||y+height>image.height)throw new Error('ROI outside image: '+roi);
  let red=0,green=0,blue=0,count=0;
  for(let row=y;row<y+height;row++)for(let column=x;column<x+width;column++){
    const index=(row*image.width+column)*image.channels;
    red+=image.data[index];green+=image.data[index+1];blue+=image.data[index+2];count++;
  }
  const mean=[red/count,green/count,blue/count];
  const luminance=.2126*mean[0]+.7152*mean[1]+.0722*mean[2];
  return {mean:mean.map(value=>+value.toFixed(2)),luminance:+luminance.toFixed(2),
    chroma:+(Math.max(...mean)-Math.min(...mean)).toFixed(2)};
}
