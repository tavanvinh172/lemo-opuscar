export const fps=24, length=42;
const mix=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
export const narration=[
  {id:'01',at:.55}, {id:'02',at:8.6}, {id:'03',at:14.6},
  {id:'04',at:23.0}, {id:'05',at:33.15},
];
export const captions=[
  [.55,3.20,'Cá hề Cam có cả một rạn san hô để bơi.'],
  [3.20,6.22,'Vì sao Cam cứ ở gần hải quỳ?'],
  [8.6,10.52,'Một cái bóng lướt qua.'],
  [10.52,13.30,'Cam lập tức đổi hướng, quẫy đuôi quay về.'],
  [14.6,17.34,'Cam lách vào giữa các xúc tu.'],
  [17.34,21.27,'Xúc tu có tế bào châm, tạo thành một nơi trú hữu ích.'],
  [23.0,26.35,'Lớp nhầy trên da được cho là giúp bảo vệ cá'],
  [26.35,29.0,'khi chạm vào xúc tu.'],
  [29.0,31.0,'Đây là lớp bảo vệ rất mỏng.'],
  [33.15,36.13,'Khi mặt nước yên trở lại, Cam ló ra.'],
  [36.13,39.77,'Nhìn từ trên, Cam vẫn bơi sát chỗ trú.'],
];
export const shots=[
  {from:0,to:6,camera:'dolly',purpose:'Đọc hải quỳ và đường bơi ra.'},
  {from:6,to:14,camera:'tracking',purpose:'Bóng lướt qua và Cam đổi hướng.'},
  {from:14,to:22,camera:'low-tracking',purpose:'Đọc lớp xúc tu che Cam khi cậu lách vào.'},
  {from:22,to:32,camera:'macro',purpose:'Đọc tiếp xúc và lớp nhầy minh họa.'},
  {from:32,to:37,camera:'topDown',purpose:'Đọc khoảng cách Cam giữ với hải quỳ.'},
  {from:37,to:42,camera:'dolly-out',purpose:'Kết cảnh Cam ló ra cạnh nơi trú.'},
];

export function filmState(frame){
  const t=frame/fps;
  const leaving=ease(2.55,8.80,t), turning=ease(8.32,12.83,t), home=ease(11.2,18.9,t), peek=ease(31.5,38.6,t);
  const pivot=turning*Math.PI;
  const tucking=ease(15.1,21,t)*(1-ease(22.0,24.0,t));
  const returnAngle=ease(30.1,36.1,t)*.75;
  const x=-.78+1.86*leaving-2.22*home+.16*peek;
  const y=.10+.12*leaving-.38*home-.10*tucking+.38*peek;
  const z=.17+.47*Math.sin(Math.PI*turning)-.21*home+.40*ease(21.0,23.7,t)-.28*peek;
  const behavior=t<2.7?'hover':t<8.32?'swim':t<12.83?'turn':t<14.8?'swim':t<31.5?'shelter':'hover';
  const yaw=pivot-returnAngle;
  const start=8.32,end=12.83;
  const progress=behavior==='turn'?ease(start,end,t):undefined;
  return {t,behavior,progress,position:[x,y,z],yaw,wrapperYaw:behavior==='turn'?0:yaw,
    reactivity:.48*(ease(14.3,17.6,t)-ease(19.5,21.8,t)),
    shadow:{position:[mix(-2.1,3.7,ease(6.67,10.1,t)),.39],opacity:.62*(ease(6.62,7.54,t)-ease(8.99,10.8,t))},
    mucus:ease(24.75,25.45,t)*(1-ease(29.35,30.20,t))};
}
