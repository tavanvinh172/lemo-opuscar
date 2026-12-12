import {smooth} from '../../mesh.mjs';

export const terrainProfiles=Object.freeze({
  reef:(x,z)=>-1.25+.12*Math.sin(x*.91+z*.84)+.08*Math.cos(x*2.2-z*.8),
  forest:(x,z)=>-1.30+.44*Math.sin(x*.51+z*.25)**2+.2*Math.cos(z*.82)+.55*smooth(-2,-7,z),
  tank:(x,z)=>-.78+.078*Math.sin(x*1.92+z)*Math.cos(z*.78)+.12*smooth(.6,2.8,x),
  mangrove:(x,z)=>-1.94+.12*Math.cos(x*.75-z)+1.62*smooth(-2.6,-7,z),
  indoor:()=>-.87,
  courtyard:()=>0,
});

const make=(label,theme,background,fog,lighting,focus,floorBounds,anchors,artDirection)=>Object.freeze({
  label,theme,background,fog,lighting,focus:Object.freeze(focus),
  heightAt:terrainProfiles[theme],floorBounds:Object.freeze(floorBounds),
  anchors:Object.freeze(Object.fromEntries(Object.entries(anchors).map(([k,v])=>[k,Object.freeze(v)]))),
  production:true,
  ...(artDirection?{artDirection}:{}),
});
export const productionEnvironments=Object.freeze({
  'reef-garden':make('Vườn rạn nông','reef','#4a9a9d',.075,'underwater',[-.55,-.12,0],[24,20],
    {shelter:[-.75,-1.04,.1],reefStone:[1.02,-1.09,-.53],water:[0,2.5,0]}),
  'canopy-ravine':make('Tầng tán rừng nhiệt đới','forest','#77a489',.064,'tropical-forest',[-.4,.2,0],[24,22],
    {perch:[0,-.42,0],canopy:[-1.5,2,-3]}),
  'terrarium-studio':make('Bể nuôi trên tủ gỗ','tank','#b7c6ad',.036,'indoor',[0,-.43,.1],[6,3.8],
    {shelter:[.92,-.68,-.44],dish:[-1.51,-.68,.20],surface:[0,-.78,0]}),
  'mangrove-tide':make('Bìa rừng ngập mặn','mangrove','#9bbbae',.062,'golden-hour',[.18,.18,0],[25,23],
    {water:[0,0,0],perch:[.92,1.49,0],root:[2.5,-.54,-1.7]}),
  'mangrove-dappled':make('Rừng ngập mặn · vệt nắng','mangrove','#9cbaac',.057,'golden-hour',[.18,.75,0],[25,23],
    {water:[0,0,0],perch:[-.92,1.43,0],root:[2.5,-.54,-1.7]},'dappled'),
  'indoor-studio':make('Phòng sáng cửa sổ','indoor','#c3c8ae',.028,'indoor',[0,-.33,0],[9,8],
    {cabinet:[0,-1,0],window:[1.2,1.75,-4.2]}),
  'koi-courtyard':make('Sân vườn có ao koi','courtyard','#d8c7a5',.022,'golden-hour',[0,.7,1.8],[12,12],
    {cabinet:[1.0,.92,-1.55],window:[1.0,1.8,0],pond:[0,.06,3.2],release:[1.1,.32,1.95]}),
});

export function seededRandom(seed){
  let state=seed>>>0;
  return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
}

/** A smooth seeded field in [0,1]; `habitatScatter` thins its candidates with it when `clump` is above zero. */
export function patchField(seed=1){
  const random=seededRandom(seed*15485863+31);
  const phase=Array.from({length:4},()=>random()*Math.PI*2);
  const frequency=[1.6+random()*1.2,1.6+random()*1.2,2.6+random()*1.4,2.6+random()*1.4];
  return (x,z)=>Math.min(1,Math.max(0,.5+.25*(Math.sin(x*frequency[0]+phase[0])+Math.sin(z*frequency[1]+phase[1]))
    +.125*(Math.sin((x+z)*frequency[2]+phase[2])+Math.sin((x-z)*frequency[3]+phase[3]))));
}

export function habitatScatter({seed=1,density=1,quantity=10,bounds=[-4,4,-4,0],focus=[0,0],
  clearance=.8,heightAt=()=>0,clump=0,sizeSkew=0}={}){
  if(!Number.isFinite(density)||density<0||density>4||!Number.isInteger(quantity)||quantity<0||
    bounds.length!==4||bounds.some(value=>!Number.isFinite(value))||bounds[0]>bounds[1]||bounds[2]>bounds[3]||
    !Number.isFinite(clump)||clump<0||clump>1||!Number.isFinite(sizeSkew)||sizeSkew<0||sizeSkew>1){
    throw new Error('Invalid habitat scatter');
  }
  const random=seededRandom(seed);
  const [left,right,far,near]=bounds;
  const count=Math.round(quantity*density);
  const placements=[];
  const patch=clump>0?patchField(seed):null;
  const attempts=clump>0?count*16:count*4;
  for(let i=0;i<attempts&&placements.length<count;i++){
    const x=left+(right-left)*random(),z=far+(near-far)*random(),draw=random();
    // The skew keeps the size range but moves its mass to small plants: the mean size drops, so raise `density` to keep coverage.
    const skewed=sizeSkew>0?Math.pow(draw,1+1.4*sizeSkew):draw;
    const size=.54+skewed*.95;
    const rotation=random()*Math.PI*2;
    if(Math.hypot(x-focus[0],z-focus[1])<clearance)continue;
    if(patch&&patch(x,z)<clump*.9)continue;
    placements.push({position:[x,heightAt(x,z),z],scale:size,rotation:[0,rotation,0],seed:seed+i});
  }
  return placements;
}

export function windAt(time,seed=0,strength=1){
  return strength*(.68*Math.sin(time*1.67+seed*.32)+.32*Math.sin(time*2.91-seed*.72));
}
