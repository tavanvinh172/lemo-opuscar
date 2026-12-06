const checkNumber=(value,name,{min=-Infinity,max=Infinity}={})=>{
  if(!Number.isFinite(value)||value<min||value>max)throw new Error(name+' must be a finite number');
  return value;
};

export function waveRadius(age,{delay=0,speed=.42,startRadius=.08}={}){
  checkNumber(age,'Wave age',{min:0});checkNumber(delay,'Wave delay',{min:0});
  checkNumber(speed,'Wave speed',{min:0});checkNumber(startRadius,'Wave start radius',{min:0});
  const t=age-delay;
  return t<0?startRadius:startRadius+t*speed;
}

export function waveAmplitude(age,{delay=0,decay=1.5,lifetime=3}={}){
  checkNumber(age,'Wave age',{min:0});checkNumber(delay,'Wave delay',{min:0});
  checkNumber(decay,'Wave decay',{min:0});checkNumber(lifetime,'Wave lifetime',{min:0});
  const t=age-delay;
  return t<0||t>=lifetime?0:Math.exp(-t*decay);
}

export function waveBand(distance,radius,{width=.06}={}){
  checkNumber(distance,'Wave distance',{min:0});checkNumber(radius,'Wave radius',{min:0});
  checkNumber(width,'Wave width',{min:1e-6});
  const w=width+radius*.06;
  const d=(distance-radius)/w;
  return Math.exp(-d*d);
}

export function waveIntensity(distance,age,{delay=0,speed=.42,startRadius=.08,width=.06,decay=1.5,lifetime=3}={}){
  return waveBand(distance,waveRadius(age,{delay,speed,startRadius}),{width})*
    waveAmplitude(age,{delay,decay,lifetime});
}

export function waveEvents(events,time,{max=4,lifetime=3}={}){
  checkNumber(time,'Wave time',{min:0});checkNumber(max,'Wave max',{min:1});
  checkNumber(lifetime,'Wave lifetime',{min:0});
  if(!Array.isArray(events))throw new Error('Wave events must be an array');
  const active=[];
  for(const event of events){
    if(!event||!Number.isFinite(event.x)||!Number.isFinite(event.z))throw new Error('Wave event needs x and z');
    const at=event.at??event.t;
    checkNumber(at,'Wave event time',{min:0});
    const age=time-at;
    if(age<0||age>=lifetime)continue;
    const strength=event.strength??1;
    checkNumber(strength,'Wave strength',{min:0,max:1});
    active.push([event.x,event.z,age,strength]);
  }
  while(active.length<max)active.push([0,0,0,0]);
  return active.slice(0,max);
}
