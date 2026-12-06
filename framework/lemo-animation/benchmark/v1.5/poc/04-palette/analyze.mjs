import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodePng,stats} from './png.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const out=path.join(here,'..','..','lab','palette','out');

const regions={
  '300':{sky:[680,730,100,80],canopy:[700,100,100,80],sand:[700,1300,200,120],
    fish:[300,960,200,70],surround:[900,950,120,80]},
  '1000':{sky:[380,20,160,80],canopy:[650,220,120,100],sand:[450,1500,250,150],
    fish:[870,1100,150,150],surround:[620,1120,120,120]}
};

function measure(frame){
  const before=decodePng(path.join(out,'before-'+frame+'.png'));
  const after=decodePng(path.join(out,'after-'+frame+'.png'));
  const result={frame:+frame};
  for(const [name,roi] of Object.entries(regions[frame])){
    const b=stats(before,roi),a=stats(after,roi);
    result[name]={roi,before:b,after:a,deltaLuminance:+(a.luminance-b.luminance).toFixed(2)};
  }
  if(result.fish&&result.surround){
    result.salience={before:+(result.fish.before.luminance-result.surround.before.luminance).toFixed(2),
      after:+(result.fish.after.luminance-result.surround.after.luminance).toFixed(2)};
    result.salience.delta=+(result.salience.after-result.salience.before).toFixed(2);
  }
  return result;
}

console.log(JSON.stringify({generated:new Date().toISOString(),baseline:'7eb0896',
  note:'ROI luminance in sRGB 0-255; salience = fish luminance minus adjacent water luminance.',
  frames:['300','1000'].map(measure)},null,2));
