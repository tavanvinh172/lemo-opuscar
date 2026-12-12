import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {renderToStaticMarkup} from 'react-dom/server';

const examples = fileURLToPath(new URL('../examples/production-capabilities/', import.meta.url));
const compiled = await build({
  stdin:{resolveDir:examples,contents:`
    export {ExplanationExample,ComparisonExample} from './graphics.jsx';
    export {ConstructionExample} from './construction.jsx';
  `},
  bundle:true, packages:'external', platform:'node', format:'cjs', write:false,
});
const graphics = {};
const require = createRequire(import.meta.url);
const target = {exports: graphics};
new Function('require','module','exports',compiled.outputFiles[0].text)(require,target,graphics);
const {createElement} = require('react');

test('the educational components render a scale, comparable quantities and labeled flow', () => {
  const {ExplanationExample,ComparisonExample} = target.exports;
  const picture = renderToStaticMarkup(createElement(ExplanationExample));
  assert.match(picture, /1\.2/);
  assert.match(picture, /240 L/);
  assert.match(picture, /O₂ · 7.2 mg\/L/);
  assert.match(picture, /Ngày 3/);
  assert.match(picture, /Ống hút/);
  assert.match(picture, /Ống trả/);
  assert.doesNotMatch(picture, /NaN|Infinity/);
  const starting = renderToStaticMarkup(createElement(ExplanationExample,{progress:0}));
  assert.notEqual(picture, starting);
  assert.match(renderToStaticMarkup(createElement(ComparisonExample)), /Trước.*Sau/);
  if (process.env.LEMO_EXPLANATION_SVG) {
    const {writeFileSync} = require('node:fs');
    writeFileSync(process.env.LEMO_EXPLANATION_SVG, picture);
  }
});

test('construction example renders the hose stream down to the water level and then removes it', () => {
  const {ConstructionExample} = target.exports;
  const at = frame => renderToStaticMarkup(createElement(ConstructionExample, {frame}));
  const filling = at(68);
  const surface = filling.match(/M[\d.]+ ([\d.]+)H[\d.]+L414 228/)[1];
  assert.ok(filling.includes('M468 61Q390 22 352 ' + surface));
  assert.doesNotMatch(at(20), /M468 61Q390 22/);
  assert.doesNotMatch(at(80), /M468 61Q390 22/);
});
