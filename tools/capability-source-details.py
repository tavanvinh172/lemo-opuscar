"""Download selected implementations from pinned trees."""
import hashlib
import json
import runpy
from pathlib import Path

context=runpy.run_path(str(Path(__file__).with_name('capability-research.py')))
targets={
 'InteractiveComputerGraphics/PositionBasedDynamics':['PositionBasedDynamics.cpp','XPBD.cpp','PositionBasedElasticRods.cpp'],
 'gkjohnson/three-mesh-bvh':['src/core/MeshBVH.js','src/core/cast/shapecast.js'],
 'dimforge/rapier':['src/pipeline/physics_pipeline.rs','src/pipeline/query_pipeline.rs'],
 'pmndrs/drei':['src/core/Bounds.tsx','src/core/ContactShadows.tsx'],
 'pmndrs/postprocessing':['src/core/EffectComposer.js','src/effects/SSAOEffect.js'],
 'theatre-js/theatre':['packages/core/src/sequences/Sequence.ts'],
 'motion-canvas/motion-canvas':['packages/core/src/tweening/tween.ts','packages/2d/src/lib/components/Line.ts'],
 'pixijs/pixijs':['src/ticker/Ticker.ts','src/scene/graphics/shared/Graphics.ts'],
 'm-bain/whisperX':['whisperx/alignment.py','whisperx/asr.py'],
}
for repo,wanted in targets.items():
 folder=context['OUT']/'sources'/repo.replace('/','--')
 data=json.loads((folder/'manifest.json').read_text())
 for suffix in wanted:
  for path in [p for p in data['tree'] if p.endswith(suffix)][:1]:
   try:
    raw=context['fetch'](f"https://raw.githubusercontent.com/{repo}/{data['commit']}/{path}")
    name='detail-'+Path(path).name
    (folder/name).write_bytes(raw)
    data['files'].append({'path':path,'local':name,'sha256':hashlib.sha256(raw).hexdigest(),
      'url':f"https://github.com/{repo}/blob/{data['commit']}/{path}"})
   except Exception as error: print(repo,path,error)
 (folder/'manifest.json').write_text(json.dumps(data,indent=2),encoding='utf-8')
 print(repo,flush=True)
