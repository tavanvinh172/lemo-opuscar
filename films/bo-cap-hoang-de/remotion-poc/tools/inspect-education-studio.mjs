import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from '../../../../node_modules/playwright-core/index.mjs';

const out=new URL('../out/education/verification/',import.meta.url);
await mkdir(out,{recursive:true});
const [url,executablePath]=process.argv.slice(2);
if(!url||!executablePath) throw new Error('Pass the Remotion Studio URL and the Chromium executable');
const browser=await chromium.launch({headless:true,executablePath,args:['--use-gl=angle','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:1500,height:1180},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{
    if(message.type()==='error'&&/shader|THREE.WebGL/.test(message.text()))errors.push(message.text());
  });
  await page.goto(url);
  const film=page.locator('[data-education-frame]').first();
  await film.locator('canvas').first().waitFor({state:'visible',timeout:25000});
  const seek=async(frame)=>{
    await page.evaluate(frame=>window.remotion_setFrame(frame,'DungChoBoCapAnLucNay',1),frame);
    await page.waitForFunction(frame=>Number(document.querySelector('[data-education-frame]')?.dataset.educationFrame)===frame,frame);
  };
  async function capture(name){
    await page.waitForTimeout(380);
    const frame=Number(await film.getAttribute('data-education-frame'));
    const bounds=await film.boundingBox();
    const output=fileURLToPath(new URL(`studio-${name}-${frame}.png`,out));
    await film.screenshot({path:output,animations:'disabled'});
    return {frame,output,width:bounds.width,height:bounds.height};
  }
  await seek(267);
  const top=await capture('direct');
  await seek(440);
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>Number(document.querySelector('[data-education-frame]')?.dataset.educationFrame)>=460,
    {timeout:12000});
  await page.keyboard.press('Space');
  const played=await capture('played');
  await seek(267);
  await seek(played.frame);
  const sought=await capture('sought');
  const result={title:await page.title(),top,played,sought,errors};
  await writeFile(new URL('studio.json',out),JSON.stringify(result,null,2));
  console.log(result);
  if(errors.length)process.exitCode=1;
}finally{await browser.close();}
