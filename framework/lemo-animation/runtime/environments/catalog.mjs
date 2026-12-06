import {productionEnvironments} from './production/layout.mjs';
export const sandHeight=(x,z)=>-1.14+.055*Math.sin(x*1.55+z*.86)+.029*Math.cos(z*2.6-x*.92);
export const forestHeight=(x,z)=>-.78+.13*Math.sin(x*.58+z*.52)+.10*Math.cos(z*.88-x*.72);
export const tankHeight=(x,z)=>-.73+.045*Math.sin(x*2.1+z)*Math.cos(z*.82);
export const meadowHeight=(x,z)=>-.88+.21*Math.cos(x*.52+z*.32)+.12*Math.sin(z*.93);
const point=(...values)=>Object.freeze(values);
export const environments=Object.freeze({
  'reef-shallows':{label:'Rạn nông',theme:'saltwater',background:'#66a6ad',fog:.085,heightAt:sandHeight,
    anchors:{shelter:point(-1.50,-.98,-.02),reefStone:point(2.55,-.94,-.36)},floorBounds:point(20,17)},
  'tropical-perch':{label:'Cành rừng nhiệt đới',theme:'forest',background:'#aab780',fog:.082,heightAt:forestHeight,
    anchors:{perch:point(0,-.56,0),canopy:point(-1.5,2.1,-3)},floorBounds:point(18,16)},
  'cork-terrarium':{label:'Bể nuôi có vỏ bần',theme:'tank',background:'#b1c5ad',fog:.031,heightAt:tankHeight,
    anchors:{shelter:point(.93,-.70,-.49),dish:point(-1.45,-.65,.23)},floorBounds:point(6,3.8)},
  ...productionEnvironments,
  'sunlit-meadow':{label:'Đồng cỏ ven rừng',theme:'meadow',background:'#bbd3aa',fog:.058,heightAt:meadowHeight,
    anchors:{rock:point(1.68,-.82,-.35),path:point(-.2,-.70,0)},floorBounds:point(20,17)},
});
for(const item of Object.values(environments)){Object.freeze(item.anchors);Object.freeze(item);}
export function getEnvironment(id){
  if(!Object.hasOwn(environments,id))throw new Error('Unknown environment: '+id);
  return environments[id];
}

export const environmentRevisions=Object.freeze({
  'reef-shallows':'reef-shallows-1.0',
  'tropical-perch':'tropical-perch-1.1',
  'cork-terrarium':'cork-terrarium-1.0',
  'sunlit-meadow':'sunlit-meadow-1.0',
  ...Object.fromEntries(Object.keys(productionEnvironments).map(id=>[id,id+'-1.0'])),
});

export const environmentAssets=Object.freeze({
  terrain:{revision:'1.0',component:'Terrain',settings:['theme','floorBounds','heightAt'],interaction:'heightAt(x,z)'},
  rock:{revision:'1.0',component:'Rock',settings:['position','scale','rotation','color','detail'],interaction:'center and extents'},
  branch:{revision:'1.1',component:'Branch',settings:['surface','color','detail','bark'],interaction:'surface.at(distance), radius'},
  shelter:{revision:'1.0',component:'Shelter',settings:['position','scale'],interaction:'mouth at local x=0'},
  plant:{revision:'1.0',component:'Plant',settings:['position','index','aquatic'],interaction:'root at position'},
  coral:{revision:'1.0',component:'Coral',settings:['position','scale','color','seed'],interaction:'base at position'},
  anemone:{revision:'1.1',component:'Anemone',settings:['position','time','reactivity','quantity','scale'],interaction:'tentacleLine(i,time), soft contact'},
  water:{revision:'1.0',component:'WaterShimmer',settings:['position','scale','time','opacity']},
  lighting:{revision:'1.1',component:'Daylight',settings:['key','keyColor','fill','ambient','keyIntensity','rimIntensity']},
  relief:{revision:'1.0',component:'ReliefTerrain',settings:['bounds','heightAt','palette','seed','position'],interaction:'heightAt(x,z)'},
  erodedRock:{revision:'1.0',component:'ErodedRock',settings:['position','rotation','scale','seed','palette','form','detail'],interaction:'center and scaled extents'},
  tree:{revision:'1.0',component:'OrganicWood',settings:['points','radii','palette','seed','position','rotation','scale','wind','finish','roughness'],interaction:'authored centerline and radii'},
  leaf:{revision:'1.0',component:'CanopyLeaf',settings:['position','rotation','scale','seed','palette','shape','wind'],interaction:'base at position'},
  foliage:{revision:'1.0',component:'Foliage',settings:['position','rotation','scale','density','spread','seed','palette','shape','variant','wind']},
  softCoral:{revision:'1.0',component:'SoftCoral',settings:['position','rotation','scale','density','seed','palette','shape'],interaction:'base at position'},
  tide:{revision:'1.0',component:'TideSurface',settings:['size','position','palette','opacity'],interaction:'surface height = position.y'},
  flowAnemone:{revision:'1.0',component:'FlowAnemone',settings:['position','scale','rotation','seed','density','reactivity','palette','tipPalette'],
    interaction:'center of soft polyp'},
  canopyCluster:{revision:'1.0',component:'CanopyCluster',settings:['position','scale','seed','count','palette','spread']},
  fresnelWaterline:{revision:'1.0',component:'FresnelWaterline',settings:['origin','size','opacity','shallow','lower','glint']},
  contactFoam:{revision:'1.0',component:'ContactFoam',settings:['origin','age','radius','color']},
  underwaterShaft:{revision:'1.0',component:'UnderwaterShaft',settings:['position','angle','width','length','opacity']},
  drift:{revision:'1.0',component:'DriftParticles',settings:['bounds','center','seed','density','tint']},
  terrarium:{revision:'1.0',component:'Environment',settings:['seed','density','anchors','background','fog'],interaction:'shelter, dish and terrain height'},
  indoor:{revision:'1.0',component:'Environment',settings:['background','fog','lighting','floorBounds'],interaction:'cabinet and window anchors'},
});

export function configureEnvironment(id,options={}){
  const baseline=getEnvironment(id);
  if(Object.keys(options).length===0)return baseline;
  const {anchors,floorBounds,heightAt,background,fog}=options;
  return {...baseline,anchors:{...baseline.anchors,...anchors},floorBounds:floorBounds??baseline.floorBounds,
    heightAt:heightAt??baseline.heightAt,background:background??baseline.background,fog:fog??baseline.fog};
}
