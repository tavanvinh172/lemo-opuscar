"""BVH intersections on the rigid plate interiors. Subtract existing rest contacts."""
import json
import sys
from itertools import combinations
from pathlib import Path
from mathutils import Quaternion, Vector
from mathutils.bvhtree import BVHTree

source=Path(sys.argv[sys.argv.index("--")+1])
data=json.loads(source.read_text())
points=[Vector(point) for point in data["points"]]
identities={int(key):value for key,value in data["labels"].items()}
regions={int(key):value for key,value in data["regions"].items()}

def check_pair(a,b):
    left,right=identities[a],identities[b]
    if left["chain"]==right["chain"]:
        return abs(left["index"]-right["index"])>1
    if a==0:
        return right["index"]>=2
    return left["index"]>=1 and right["index"]>=1

pairs=[(a,b) for a,b in combinations(sorted(regions),2) if check_pair(a,b)]

def intersect(pose):
    offsets=[Vector(v[:3]) for v in pose]
    rotations=[Quaternion((v[6],*v[3:6])) for v in pose]
    deformed=[]
    for p,w in zip(points,data["influences"]):
        a,b,mix=w["a"],w["b"],w["mix"]
        left=rotations[a] @ p + offsets[a]
        right=rotations[b] @ p + offsets[b]
        deformed.append(left.lerp(right,1-mix))
    trees={b:BVHTree.FromPolygons(deformed,faces,all_triangles=True) for b,faces in regions.items()}
    return {(a,b):len(contacts) for a,b in pairs if (contacts:=trees[a].overlap(trees[b]))}

rest=intersect(data["poses"]["base"])
new=[]
for pose,transform in data["poses"].items():
    if pose=="base":
        continue
    for pair,count in intersect(transform).items():
        if pair not in rest:
            new.append((pose,[identities[b] for b in pair],count))
print(json.dumps({"poses":len(data["poses"])-1,"rigidPairs":len(pairs),
                  "pairsAlreadyTouchingInRest":len(rest),"newPlateIntersections":new},ensure_ascii=False))
