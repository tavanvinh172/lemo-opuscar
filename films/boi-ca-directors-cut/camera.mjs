import {mix,smooth} from '../../framework/lemo-animation/runtime/mesh.mjs';
import {kingfisherBillGrip} from '../../framework/lemo-animation/runtime/characters/kingfisher/flight.mjs';
import {motionCurve} from '../../framework/lemo-animation/runtime/interaction/motion-curve.mjs';
import {birdAt,rest,splashes} from './timeline.mjs';

const blend = (a,b,t) => a.map((value,i)=>mix(value,b[i],t));
const aim = (position,target,fov) => ({position,target,fov});
const flyCamera = motionCurve([
  [17.65,1.46,1.26,7.34,42], [18.5,1.52,1.62,7.35,41],
  [19.8,1.02,2.66,7.45,47], [21,.44,2.95,7.65,46],
  [22,-.53,2.89,7.75,48], [23.18,-.90,2.73,7.51,45],
  [25,-.27,2.64,6.76,37],
]);

export const shots = [
  [0,96,'establishing','Xác lập cành, khoảng nước và Bói.'],
  [96,192,'closeUp','Bắt hướng nhìn xuống nước.'],
  [192,300,'pointOfView','Thấy cá lướt qua khoảng sáng dưới mặt nước.'],
  [300,360,'medium','Dồn trọng tâm, nhả chân và bật khỏi cành.'],
  [360,390,'cutaway','Mỏ cắt mặt nước ở đầu đường lao.'],
  [390,424,'tracking','Mỏ khép quanh cá, đuôi quẫy rồi chim ngẩng.'],
  [424,504,'tracking','Trồi lên, giọt tách khỏi nước và lượn đổi hướng.'],
  [504,600,'wide','Giữ cành và chim cùng khung khi giảm tốc, đáp.'],
  [600,792,'closeUp','Mồi quẫy nhẹ, Bói chỉnh vị trí và nuốt.'],
  [792,864,'dolly','Trở ra toàn cảnh sau khi chim yên.'],
].map(([start,end,camera,purpose])=>({start,end,camera,purpose}));

export function cameraAt(time,bird,prey) {
  const {position} = bird.pose;
  if(time < 4){
    const t=smooth(0,4,time);
    return aim(blend([1.26,2.94,7.9],[.88,2.73,7.42],t),[-1.02,1.13,-.27],43);
  }
  if(time < 8){
    const t=smooth(4,8,time);
    return aim(blend([.42,2.53,5.12],[.16,2.46,4.78],t),[-1,1.80,-.22],39);
  }
  if(time < 12.5){
    const [x,y,z]=prey.center;
    return aim([x+.37,-.83,3.85],[x-.075,y+.12,z],32);
  }
  if(time < 15){
    const t=smooth(14.2,14.98,time);
    return aim([.67,2.56,6.33],[mix(-1,-.58,t),mix(1.67,1.57,t),-.18],mix(39,44,t));
  }
  if(time < 16.25){
    const t=smooth(15,16.25,time);
    return aim([mix(.25,.93,t),.33,6.8],[mix(-.12,.68,t),mix(.84,.25,t),.23],43);
  }
  if(time < 424/24){
    const bill=kingfisherBillGrip(bird.pose);
    const t=smooth(17.05,17.66,time);
    return aim([bill[0]+.28,-.69,4.73],[mix(bill[0]-.39,bill[0]-.49,t),mix(-.66,-.19,t),.36],44);
  }
  if(time < 25){
    const [x,y,z,fov]=flyCamera(time).value;
    const [px,py,pz]=birdAt(time+.12).pose.position;
    const returnToBranch=smooth(21.55,23.74,time);
    const water=splashes[1].center;
    const climb=smooth(424/24,18.9,time);
    const target=blend([mix(water[0]-.20,px-.10,climb),mix(.51,py,climb),pz],
      [rest[0]+.35,rest[1]-.03,rest[2]],returnToBranch);
    return aim([mix(x+position[0]*.32,x,returnToBranch),y,z],target,fov);
  }
  if(time < 33){
    const t=smooth(25,29.5,time);
    return aim(blend([.43,2.33,4.98],[.01,2.33,4.62],t),[-1.00,mix(1.78,1.97,t),-.28],43);
  }
  const t=smooth(33,36,time);
  return aim(blend([.54,2.62,6.71],[1.04,2.69,7.60],t),[-1.02,mix(1.31,1.05,t),-.30],42);
}
