import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodePng,stats} from './png.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const out=path.join(here,'..','..','lab','contact','out');

const regions={
  'sphere':[430,640,220,180],
  'haloLeft':[220,1360,180,90],
  'haloRight':[700,1380,180,90],
  'haloFront':[430,1400,220,70],
  'sky':[500,80,200,120]
};

const before=decodePng(path.join(out,'studio-before.png'));
const after=decodePng(path.join(out,'studio-after.png'));
const result={};
for(const [name,roi] of Object.entries(regions)){
  const b=stats(before,roi),a=stats(after,roi);
  result[name]={roi,before:b,after:a,deltaLuminance:+(a.luminance-b.luminance).toFixed(2)};
}

const evidence={generated:new Date().toISOString(),
  lab:'benchmark/v1.5/lab/contact',frame:0,resolution:[1080,1920],
  camera:'macro {target:[0,-.05,-.4],offset:[.9,.75,2.4],fov:34}',
  subject:'sphere r=.34 on platform, castShadow off; ContactShadow r=.78 opacity=.42 inner=.1',
  note:'ROI luminance in sRGB 0-255. Positive/negative deltaLuminance = after minus before.',
  regions:result};
fs.writeFileSync(path.join(here,'evidence-contact.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify(evidence,null,2));
