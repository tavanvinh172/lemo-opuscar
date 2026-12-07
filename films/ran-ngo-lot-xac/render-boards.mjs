import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {createProductionLock, sha256} from '../../framework/lemo-animation/tools/production-lock.mjs';

const [target = 'out/r01', mode] = process.argv.slice(2);
const out = resolve(target);
await mkdir(out,{recursive:true});
const lock = await createProductionLock('production.json');
const started = performance.now();
const serveUrl = await bundle({entryPoint:resolve('root.jsx')});
const browser = await openBrowser('chrome',{browserExecutable:process.env.LEMO006_BROWSER,chromiumOptions:{gl:'angle'}});
const base = {serveUrl,puppeteerInstance:browser,logLevel:'error'};
const jobs = mode==='dev'
  ? [ ...[0,101,151,173,196,236,260,274,286,306,335].map(frame => ['Motion','dev-'+frame,frame]),
    ['Character-A','character-a'],['Environment','environment'],['Poster','thumbnail'] ]
  : [['Character-A','character-a'],['Character-B','character-b'],['Character-C','character-c'],
    ['Environment','environment'],['Poster','thumbnail'],
    ...Array.from({length:11},(_,frame) => ['StoryboardStills','shot-'+String(frame+1).padStart(2,'0'),frame])];
try {
  const compositions = new Map();
  const media = {};
  for (const [id,name,frame=0] of jobs) {
    if (!compositions.has(id)) compositions.set(id,await selectComposition({...base,id}));
    const filename = name+'.png';
    const output = resolve(out,filename);
    await renderStill({...base,composition:compositions.get(id),imageFormat:'png',output,frame});
    media[filename] = sha256(await readFile(output));
    console.log(filename);
  }
  if ((await createProductionLock('production.json')).sourceFingerprint !== lock.sourceFingerprint) {
    throw new Error('Source changed while rendering boards');
  }
  await writeFile(resolve(out,'board-evidence.json'),JSON.stringify({
    sourceFingerprint:lock.sourceFingerprint,backend:'angle',wallSeconds:(performance.now()-started)/1000,media,
  },null,2)+'\n');
} finally {
  await browser.close({silent:true});
}
