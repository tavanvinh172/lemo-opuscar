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
  'sunlit-meadow':{label:'Đồng cỏ ven rừng',theme:'meadow',background:'#bbd3aa',fog:.058,heightAt:meadowHeight,
    anchors:{rock:point(1.68,-.82,-.35),path:point(-.2,-.70,0)},floorBounds:point(20,17)},
});
for(const item of Object.values(environments)){Object.freeze(item.anchors);Object.freeze(item);}
export function getEnvironment(id){
  if(!Object.hasOwn(environments,id))throw new Error('Unknown environment: '+id);
  return environments[id];
}
