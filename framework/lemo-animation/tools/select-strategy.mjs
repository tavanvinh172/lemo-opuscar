import {readFile} from 'node:fs/promises';
import {recommendStrategy} from '../runtime/modeling-strategy.mjs';

const path = process.argv[2];
if (!path) {
  console.error('Usage: node tools/select-strategy.mjs <profile or character.json>');
  process.exit(2);
}
const data = JSON.parse(await readFile(path, 'utf8'));
console.log(JSON.stringify(recommendStrategy(data.modeling?.profile ?? data), null, 2));
