import {cp,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const [id,destination]=process.argv.slice(2);
if(!id||!/^[a-z][a-z0-9-]*$/.test(id)||!destination){
  console.error('Usage: node tools/scaffold.mjs character-id new-directory');
  process.exit(2);
}
const dir=resolve(destination);
await cp(new URL('../templates/character/',import.meta.url),dir,{recursive:true,errorOnExist:true,force:false});
const path=resolve(dir,'character.json');
const manifest=JSON.parse(await readFile(path,'utf8'));
await writeFile(path,JSON.stringify({...manifest,id},null,2)+'\n');
