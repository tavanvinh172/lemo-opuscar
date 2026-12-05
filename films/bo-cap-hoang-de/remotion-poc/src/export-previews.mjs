import {mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {reviewViews} from './camera.mjs';

const out = 'out/duyet-hinh';
mkdirSync(out,{recursive:true});
const names = ['kep-truoc','kep-ben','kep-tren','kep-3-4','be-nuoi'];
const compositions = [...reviewViews.map((view) => view.id),'BeNuoi'];
for (const [index,id] of compositions.entries()) {
  const result=spawnSync(process.execPath, [
    'node_modules/@remotion/cli/remotion-cli.js', 'still', 'src/review.jsx',
    id,`${out}/${names[index]}.png`, '--gl=angle', ...process.argv.slice(2),
  ], {stdio:'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
