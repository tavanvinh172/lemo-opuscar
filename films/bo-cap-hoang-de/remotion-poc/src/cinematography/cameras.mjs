// Layout presets in world coordinates. A subject point may be sampled on any frame.
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const ease=(t)=>{const x=Math.min(1,Math.max(0,t));return x*x*(3-2*x);};

export const storyCameras={
  establishing({target,offset=[-4.7,2.7,7.6],fov=46}) {
    return {target,position:add(target,offset),fov};
  },
  medium({target,offset=[-.9,1.05,3.55],fov=38}) {
    return {target,position:add(target,offset),fov};
  },
  macro({target,offset=[.48,.36,1.47],fov=35}) {
    return {target,position:add(target,offset),fov};
  },
  tracking({target,offset=[-.7,.53,3.18],lookAhead=[0,0,0],fov=43}) {
    return {target:add(target,lookAhead),position:add(target,offset),fov};
  },
  topDown({target,height=4.7,up=[-.7,0,-1],fov=42}) {
    return {target,position:add(target,[0,height,0]),up,fov};
  },
  dolly({target,from,to,progress,fov=44}) {
    return {target,position:add(target,mix(from,to,ease(progress))),fov};
  },
  orbit({target,radius=3.5,height=1.1,from=-.7,to=.4,progress,fov=42}) {
    const azimuth=from+(to-from)*ease(progress);
    return {target,position:add(target,[radius*Math.sin(azimuth),height,radius*Math.cos(azimuth)]),fov};
  },
};

export const cameraPurposes={
  establishing:'Xác lập vị trí nhân vật, đạo cụ và đường đi.',
  medium:'Đọc tư thế toàn thân khi nhân vật phản ứng.',
  macro:'Thấy rõ một tiếp xúc nhỏ hoặc dấu hiệu cần giải thích.',
  tracking:'Theo hành động mà vẫn thấy hướng chân và vật cản.',
  topDown:'Thấy khoảng cách và đường đi trong cùng một mặt phẳng.',
  dolly:'Dẫn mắt đến chi tiết hoặc mở ra kết quả của hành động.',
  orbit:'Đổi hướng nhìn để lộ phần bị che khuất.',
};
