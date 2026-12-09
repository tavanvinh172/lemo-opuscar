"""Collect pinned public repository evidence without cloning reference repositories."""
import argparse
import concurrent.futures
import hashlib
import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'films/capability-research'
REPOS = [
 'argonautcode/animal-proc-anim','InteractiveComputerGraphics/PositionBasedDynamics',
 'gkjohnson/three-mesh-bvh','dimforge/rapier','jrouwe/JoltPhysics.js',
 'yomotsu/camera-controls','theatre-js/theatre','pmndrs/postprocessing','pmndrs/drei',
 'motion-canvas/motion-canvas','pixijs/pixijs','m-bain/whisperX','Breakthrough/PySceneDetect',
 'pmndrs/react-three-rapier','mrdoob/three.js',
]

def fetch(url):
    req=urllib.request.Request(url,headers={'User-Agent':'Lemo-capability-audit'})
    with urllib.request.urlopen(req,timeout=40) as response:
        return response.read()

def collect(repo):
    folder=OUT/'sources'/repo.replace('/','--')
    folder.mkdir(parents=True,exist_ok=True)
    metadata=json.loads(fetch('https://api.github.com/repos/'+repo))
    commit=json.loads(fetch('https://api.github.com/repos/'+repo+'/commits/'+metadata['default_branch']))
    sha=commit['sha']
    tree=json.loads(fetch('https://api.github.com/repos/'+repo+'/git/trees/'+sha+'?recursive=1'))
    files=[r['path'] for r in tree.get('tree',[]) if r['type']=='blob']
    licenses=[p for p in files if Path(p).name.lower().startswith(('license','copying'))]
    packages=[p for p in files if p in ('package.json','pyproject.toml','Cargo.toml','CMakeLists.txt','requirements.txt')]
    code=[p for p in files if p.endswith(('.ts','.tsx','.js','.cpp','.h','.py','.rs','.pde')) and
          any(term in p.lower() for term in ('constraint','chain','fabrik','camera','bvh','query','world','contact','align','detector','arrow','timeline','bounds','shadow','sequence','distance','xpbd')) and
          not any(term in p for term in ('vendor/','external/','third_party/','node_modules/'))]
    examples=[p for p in files if any(t in p.lower() for t in ('example','demo','test')) and
              p.endswith(('.ts','.js','.tsx','.cpp','.py','.pde','.html'))]
    chosen=list(dict.fromkeys(licenses[:3]+packages+code[:4]+examples[:2]))
    downloaded=[]
    for index,path in enumerate(chosen):
        try:
            raw=fetch(f'https://raw.githubusercontent.com/{repo}/{sha}/{path}')
            if len(raw)>500_000: continue
            dest=f'{index:02d}-{Path(path).name}'
            (folder/dest).write_bytes(raw)
            downloaded.append({'path':path,'local':dest,'sha256':hashlib.sha256(raw).hexdigest(),
                               'url':f'https://github.com/{repo}/blob/{sha}/{path}'})
        except Exception as error:
            downloaded.append({'path':path,'error':str(error)})
    try: release=json.loads(fetch('https://api.github.com/repos/'+repo+'/releases/latest'))
    except Exception as error: release={'error':str(error)}
    result={'repo':repo,'commit':sha,'commitDate':commit['commit']['committer']['date'],
            'pushedAt':metadata['pushed_at'],'archived':metadata['archived'],'license':metadata.get('license'),
            'release':{k:release.get(k) for k in ('tag_name','published_at','html_url','error')},
            'files':downloaded,'tree':files}
    (folder/'manifest.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
    return result

def replay(manifest):
    jobs = [(repo['repo'], item) for repo in json.loads(manifest.read_text(encoding='utf-8'))
            for item in repo['files'] if 'sha256' in item]

    def verify(job):
        repo, item = job
        folder = OUT / 'sources' / repo.replace('/', '--')
        filename = folder / item['local']
        content = filename.read_bytes() if filename.is_file() else b''
        if hashlib.sha256(content).hexdigest() == item['sha256']:
            return
        revision, path = item['url'].split('/blob/', 1)[1].split('/', 1)
        content = fetch(f'https://raw.githubusercontent.com/{repo}/{revision}/{path}')
        if hashlib.sha256(content).hexdigest() != item['sha256']:
            raise ValueError(f'Digest mismatch: {repo}/{revision}/{path}')
        folder.mkdir(parents=True, exist_ok=True)
        filename.write_bytes(content)

    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        for _ in pool.map(verify, jobs):
            pass
    print(f'Verified {len(jobs)} pinned source entries.')

if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pinned', action='store_true')
    args = parser.parse_args()
    if args.pinned:
        replay(ROOT / 'framework/lemo-animation/benchmark/capability-research/upstream-manifest.json')
        raise SystemExit
    OUT.mkdir(parents=True,exist_ok=True)
    results=[]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        futures={pool.submit(collect,repo):repo for repo in REPOS}
        for future in concurrent.futures.as_completed(futures):
            try: result=future.result()
            except Exception as error: result={'repo':futures[future],'error':str(error)}
            results.append(result)
            print(result['repo'],result.get('commit',result.get('error')),flush=True)
    (OUT/'research-manifest.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
