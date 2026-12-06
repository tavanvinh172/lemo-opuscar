import {writeFile} from 'node:fs/promises';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';

export async function exportStatic(scene,destination){
  // GLTFExporter uses FileReader in both browser and Node environments.
  globalThis.FileReader ??= class {
    async readAsArrayBuffer(blob){
      try {this.result=await blob.arrayBuffer(); this.onloadend?.();}
      catch(error){this.error=error; this.onerror?.(error);}
    }
  };
  scene.updateMatrixWorld(true);
  const bytes=await new GLTFExporter().parseAsync(scene,{binary:true});
  await writeFile(destination,new Uint8Array(bytes));
}
