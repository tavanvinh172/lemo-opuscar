import {actionPhase,evaluateContact,pointBetween} from './acting.mjs';

const beats=['anticipate','action','impact','recover','end'];

const finitePoint=value=>Array.isArray(value)&&value.length===3&&value.every(Number.isFinite);

function resolve(value,time,context,label){
  const point=typeof value==='function'?value(time,context):value;
  if(!finitePoint(point))throw new Error('Interaction '+label+' must resolve to three finite numbers');
  return point;
}

export function defineInteraction({origin,target,path=pointBetween,beats:timing,tolerance=.025,events=[]}={}){
  if(!timing||typeof timing!=='object')throw new Error('Interaction needs acting beats');
  if(!beats.every(key=>Number.isFinite(timing[key])))throw new Error('Interaction beats must be finite');
  actionPhase(0,timing);
  if(typeof origin!=='function'&&!finitePoint(origin))throw new Error('Interaction origin must be a point or function');
  if(typeof target!=='function'&&!finitePoint(target))throw new Error('Interaction target must be a point or function');
  if(typeof path!=='function')throw new Error('Interaction path must be a function');
  if(!Number.isFinite(tolerance)||tolerance<=0)throw new Error('Interaction tolerance must be positive');
  const triggers=events.map(({name,at='impact'})=>{
    if(typeof name!=='string'||!name)throw new Error('Interaction event needs a name');
    if(!beats.includes(at))throw new Error('Unknown interaction beat: '+at);
    return {name,at};
  });
  const at=(time,context={})=>{
    if(!Number.isFinite(time))throw new Error('Interaction time must be finite');
    const phase=actionPhase(time,timing);
    const from=resolve(origin,time,context,'origin'),to=resolve(target,time,context,'target');
    const tip=path(from,to,phase.action);
    if(!finitePoint(tip))throw new Error('Interaction path must return three finite numbers');
    const contact=evaluateContact(tip,to,{tolerance});
    return {time,phase,origin:from,target:to,tip,contact,
      fired:triggers.filter(trigger=>time>=timing[trigger.at]).map(trigger=>trigger.name)};
  };
  return Object.freeze({beats:Object.freeze({...timing}),events:Object.freeze(triggers.map(trigger=>Object.freeze({...trigger}))),
    at,atFrame:(frame,{fps=24,context}={})=>{
      if(!Number.isFinite(frame)||!Number.isFinite(fps)||fps<=0)throw new Error('Interaction frame and fps must be finite');
      return at(frame/fps,context);
    }});
}
