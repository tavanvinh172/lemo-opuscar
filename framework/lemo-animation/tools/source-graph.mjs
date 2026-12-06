import {parse} from '@babel/parser';
import {readdir,readFile,realpath} from 'node:fs/promises';
import {dirname,extname,isAbsolute,relative,resolve,sep} from 'node:path';

const code=/\.[cm]?jsx?$/;
export function inside(root,file){
  const path=relative(root,file);
  return path!==''&&path!=='..'&&!path.startsWith('..'+sep)&&!isAbsolute(path);
}

export async function listFiles(directory){
  const entries=await readdir(directory,{withFileTypes:true});
  const files=await Promise.all(entries.filter(entry=>!entry.name.startsWith('.')).map(entry=>{
    const path=resolve(directory,entry.name);
    return entry.isDirectory()?listFiles(path):[path];
  }));
  return files.flat().sort();
}

export function moduleReferences(source){
  const root=parse(source,{sourceType:'module',plugins:['jsx','importAttributes'],createImportExpressions:true});
  const references=[];
  function add(node,kind){
    if(node?.type!=='StringLiteral')throw new Error('Nonliteral '+kind+' requires an explicit asset path');
    references.push({name:node.value,kind});
  }
  function visit(node){
    if(node?.type==='ImportDeclaration'||node?.type==='ExportAllDeclaration'||
        (node?.type==='ExportNamedDeclaration'&&node.source))add(node.source,'import');
    if(node?.type==='ImportExpression')add(node.source,'dynamic import');
    if(node?.type==='NewExpression'&&node.callee.name==='URL'&&
        node.arguments[1]?.object?.type==='MetaProperty')add(node.arguments[0],'asset URL');
    for(const [key,value] of Object.entries(node??{})){
      if(key==='loc'||key==='comments')continue;
      if(Array.isArray(value))value.filter(child=>child?.type).forEach(visit);
      else if(value?.type)visit(value);
    }
  }
  visit(root);
  return references;
}

export async function sourceGraph({root,entries,runtime}){
  const files=new Set(),packages=new Set();
  async function walk(path){
    const file=await realpath(path);
    if(!inside(root,file))throw new Error('Source escapes workspace: '+file);
    if(files.has(file))return;
    files.add(file);
    if(!code.test(file))return;
    const source=await readFile(file,'utf8');
    for(const {name,kind} of moduleReferences(source)){
      if(name.startsWith('.')){
        const target=await realpath(resolve(dirname(file),name));
        if(runtime&&inside(runtime,file)&&!inside(runtime,target)){
          throw new Error('Runtime dependency leaves runtime: '+relative(root,file)+' → '+name);
        }
        await walk(target);
      }else if(isAbsolute(name)||kind==='asset URL'){
        throw new Error('Unsupported '+kind+' in '+relative(root,file)+': '+name);
      }else if(!name.startsWith('node:')){
        const parts=name.split('/');
        packages.add(parts.slice(0,name.startsWith('@')?2:1).join('/'));
      }
    }
  }
  for(const path of entries)await walk(path);
  return {files:[...files].sort(),packages:[...packages].sort()};
}
