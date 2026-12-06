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

const portraitView=(target,offset,fov)=>({target,position:add(target,offset),fov});
Object.assign(storyCameras,{
  wide:({target,offset=[-1.9,2.8,6.4],fov=43})=>portraitView(target,offset,fov),
  closeUp:({target,offset=[.30,.41,2.20],fov=35})=>portraitView(target,offset,fov),
  extremeCloseUp:({target,offset=[.12,.19,.95],fov=31})=>portraitView(target,offset,fov),
  pointOfView:({eye,target,up=[0,1,0],fov=43})=>({position:eye,target,up,fov}),
  reveal:({target,from=[-2.4,.44,4.1],to=[.52,.75,3.4],fov=40,progress})=>
    storyCameras.dolly({target,from,to,fov,progress}),
  cutaway:({target,offset=[.14,.15,5.3],fov=36})=>portraitView(target,offset,fov),
  explanatory:({target,offset=[.35,.53,4.9],fov=38})=>portraitView(target,offset,fov),
});
Object.assign(cameraPurposes,{
  wide:'Giữ đường đi, vật cản và đích trong cùng khung.',
  closeUp:'Đọc đổi hướng mắt hoặc chuẩn bị động tác.',
  extremeCloseUp:'Xác nhận chi tiết sinh học nhỏ ở cỡ xuất.',
  pointOfView:'Nối hướng nhìn của nhân vật với vật thể.',
  reveal:'Đưa đối tượng từ khuất ra vùng có thể đọc.',
  cutaway:'Giữ mặt phẳng chia lớp và các đối tượng trong cùng trục.',
  explanatory:'Chừa khoảng trống cho đường chỉ dẫn và giữ quan hệ nhân quả.',
});

// Shift the aim at a fixed camera position. Values are fractions of the usable safe region.
export function composeView(view,{width,height,safe},{subject=[.5,.5],span=3}={}){
  const [sx,sy]=subject;
  const widthRatio=(width-safe.left-safe.right)/width;
  const heightRatio=(height-safe.top-safe.bottom)/height;
  const x=(sx-.5)*widthRatio+(safe.left-safe.right)/(2*width);
  const y=(.5-sy)*heightRatio+(safe.bottom-safe.top)/(2*height);
  const [dx,dy,dz]=view.position.map((value,i)=>value-view.target[i]);
  const length=Math.hypot(dx,dz);
  if(length<1e-8)return view;
  const distance=Math.hypot(dx,dy,dz);
  const right=[dz/length,0,-dx/length];
  const up=[-dx*dy/(length*distance),length/distance,-dz*dy/(length*distance)];
  return {...view,target:view.target.map((value,i)=>value-span*x*right[i]-span*height/width*y*up[i])};
}
