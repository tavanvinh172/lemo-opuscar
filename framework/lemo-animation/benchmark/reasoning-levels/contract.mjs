import {readFile} from 'node:fs/promises';
import {resolve, relative, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {pathToFileURL} from 'node:url';
import {checkMotionContinuity} from './framework/runtime/qa/motion-continuity.mjs';
import {measureContact} from './framework/runtime/interaction/contact-event.mjs';
import {sourceGraph, inside} from './framework/tools/source-graph.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const output = resolve(root, 'production');
const runtime = resolve(root, 'framework/runtime');
const load = file => readFile(resolve(output,file),'utf8');
const spec = JSON.parse(await readFile(resolve(root,'case.json'),'utf8'));
const serious = [];
const sections = {};
try {
  const manifest = JSON.parse(await load('production.json'));
  const story = await load('STORY.md');
  if (manifest.id !== spec.id || manifest.fps !== 24 || manifest.frames !== 120 || manifest.narration !== false ||
      !['Hook','Evidence','Payoff','Silent Story Test'].every(heading => story.includes('## '+heading))) {
    serious.push('manifest-or-story-contract');
  }
  const entry = resolve(output,'root.jsx');
  const scenePath = resolve(output,'scene.mjs');
  const graph = await sourceGraph({root,entries:[entry],runtime});
  const sources = graph.files.filter(file => /\.[cm]?jsx?$/.test(file));
  const runtimeFiles = sources.filter(file => inside(runtime,file)).map(file => relative(runtime,file));
  const productionFiles = sources.filter(file => inside(output,file));
  const requiredAsset = {koi:'characters/koi/actor.jsx','corn-snake':'characters/corn-snake.jsx'}[spec.asset];
  if (requiredAsset && !runtimeFiles.includes(requiredAsset)) serious.push('wrong-asset');
  sections.reuse = {runtimeFiles, productionFiles:productionFiles.length,
    ratio:runtimeFiles.length/(runtimeFiles.length+productionFiles.length),
    productionLines:(await Promise.all(productionFiles.map(async file =>
      (await readFile(file,'utf8')).split('\n').filter(line => line.trim()).length))).reduce((a,b)=>a+b,0)};
  if (!sources.includes(scenePath)) serious.push('render-ignores-scene');
  const {sample, transfers, events, mouthAt} = await import(pathToFileURL(scenePath));
  const known = transfers.map(transfer => ({...transfer,source:spec.source,destination:spec.destination}));
  const ids = known.map(transfer => transfer.id).sort();
  if (JSON.stringify(ids) !== JSON.stringify([...spec.entities].sort()) ||
      known.some(item => item.boundaries.length !== 5 || item.boundaries[0] < 8 || item.boundaries.at(-1) > 105)) {
    serious.push('invalid-entity-schedule');
  }
  const signedDistance = ([x,y]) => spec.id === 'snake-burrow' ? 1-x : y;
  const contains = ([x,y,z]) => spec.id === 'snake-burrow' ?
    Math.hypot(y,z) <= .30 : x >= .9 && x <= 1.6 && Math.abs(z) <= .30;
  const fromPose = (frame,id) => sample(frame).find(row => row.id === id);
  const contacts = known.map(({id,boundaries}) => measureContact({
    id:'entry-'+id, entity:id, from:boundaries[1],to:boundaries[3], contains,signedDistance,
    samplePoint: frame => mouthAt(fromPose(frame,id)),
  }));
  if (contacts.some((contact,index) => !contact || Math.abs(contact.frame-known[index].boundaries[2]) > 1)) {
    serious.push('uncorroborated-entry');
  }
  if (spec.id === 'fish-tanks' && contacts.every(Boolean) && Math.abs(contacts[0].frame-contacts[1].frame) < 4) {
    serious.push('fish-entries-overlap');
  }
  const qa = checkMotionContinuity({sample,from:0,to:119,fps:24,maxStep:.25,transitions:known,
    contacts: contacts.filter(Boolean),events});
  sections.motionIssues = qa.issues;
  serious.push(...new Set(qa.issues.map(issue=>issue.code)));
} catch (error) {
  serious.push('missing-or-invalid-deliverable');
  sections.error = error.message;
}
console.log(JSON.stringify({passed:serious.length===0,serious,...sections}));
if (serious.length) process.exitCode = 1;
