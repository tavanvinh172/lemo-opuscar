import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {FPS} from './timeline.mjs';

const cues=[
  [.18,1.25,'Khoan!'],
  [1.25,3.32,'Dế có thể cắn ngược Kẹp.'],
  [3.95,5.90,'Hôm nay, Kẹp bỏ qua con mồi'],
  [5.90,7.36,'rồi lùi vào hang.'],
  [8.02,10.05,'Ở bọ cạp non, bỏ ăn'],
  [10.05,12.58,'có thể là dấu hiệu sắp lột xác.'],
  [12.58,15.45,'Lúc lột, cơ thể rất dễ bị thương.'],
  [15.69,18.17,'Dùng kẹp dài lấy riêng con dế,'],
  [18.17,20.68,'rồi để bọ cạp yên trong chỗ trú.'],
  [21.56,23.12,'Giữ bể ổn định.'],
  [23.12,25.73,'Chờ vỏ cứng lại rồi hãy cho ăn.'],
];

export function Captions(){
  const t=useCurrentFrame()/FPS;
  const line=cues.find(([start,end])=>t>=start&&t<end)?.[2];
  const card=t<3.7?'ĐỪNG CHO ĂN LÚC NÀY'
    :t<5.35?'TRƯỚC ĐÓ':t>=10.1&&t<14.7?'CÓ THỂ SẮP LỘT XÁC'
    :t>=17.1&&t<20.9?'LẤY RIÊNG MỒI THỪA'
    :t>=23.3?'CHỜ VỎ CỨNG LẠI':null;
  return <AbsoluteFill style={{pointerEvents:'none',fontFamily:'Arial,sans-serif'}}>
    {card&&<div style={{position:'absolute',top:190,left:66,maxWidth:940,
      padding:'16px 24px',background:'#f4ba67',color:'#2d302f',fontWeight:900,fontSize:40,
      boxShadow:'0 6px 0 #54483b',borderRadius:12,letterSpacing:.25}}>{card}</div>}
    {t>=10&&t<15.55&&<div style={{position:'absolute',top:270,left:70,
      color:'#f8ecd5',fontWeight:700,fontSize:29,background:'#4c3a32',borderRadius:8,padding:'9px 14px'}}>
      Minh họa bên trong hang
    </div>}
    {line&&<div style={{position:'absolute',bottom:243,left:55,right:55,textAlign:'center',
      color:'#fff5df',fontWeight:900,fontSize:52,lineHeight:1.14,
      WebkitTextStroke:'9px #25282b',paintOrder:'stroke fill',textShadow:'0 4px 0 #24282a'}}>{line}</div>}
  </AbsoluteFill>;
}
