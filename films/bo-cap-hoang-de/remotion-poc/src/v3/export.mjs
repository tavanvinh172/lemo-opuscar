import {mkdir} from 'node:fs/promises';
import {bundle} from '@remotion/bundler';
import {getCompositions, openBrowser, renderStill} from '@remotion/renderer';
import {fileURLToPath} from 'node:url';
import {portraits, stageShots} from './views.mjs';

const entry = fileURLToPath(new URL('./review.jsx', import.meta.url));
const publicDir = fileURLToPath(new URL('../../public/', import.meta.url));
const out = fileURLToPath(new URL('../../out/duyet-hinh-v3/', import.meta.url));
const browserExecutable = process.argv.find(arg => arg.startsWith('--browser-executable='))?.slice(21);
const ids = process.argv.slice(2).filter(arg => !arg.startsWith('--'));
const paintViews = ['a','b','c'].map(look => ({id:`V3Paint-${look}`, file:`vat-lieu-${look}`}));
const available = [...paintViews, ...portraits, ...stageShots];
const views = ids.length ? ids.map(id => {
  const view = available.find(item => item.id === id);
  if (!view) throw new Error(`Unknown composition: ${id}`);
  return view;
}) : available;

await mkdir(out,{recursive:true});
const serveUrl = await bundle({entryPoint:entry, publicDir});
const puppeteerInstance = await openBrowser('chrome',{browserExecutable,chromiumOptions:{gl:'angle'}});
try {
  const compositions = await getCompositions(serveUrl,{puppeteerInstance});
  for (const view of views) {
    const composition = compositions.find(item => item.id === view.id);
    if (!composition) throw new Error(`Composition not registered: ${view.id}`);
    const output = `${out}${view.file}.png`;
    await renderStill({serveUrl, composition, puppeteerInstance, output, logLevel:'warn'});
    console.log(output);
  }
} finally {
  await puppeteerInstance.close({silent:true});
}
