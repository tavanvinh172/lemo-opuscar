"""Inspect the unchanged GLB using Blender's geometry and a 1 μm position weld."""
import sys
from pathlib import Path

import bmesh
import bpy

path = Path(sys.argv[sys.argv.index("--") + 1])
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(path))
for obj in bpy.context.scene.objects:
    if obj.type != "MESH":
        print(obj.name, obj.type)
        continue
    mesh = obj.data
    print(f"{obj.name}: {len(mesh.vertices)} vertices after import, {len(mesh.polygons)} faces, "
          f"{len(mesh.materials)} materials, {len(mesh.uv_layers)} UV sets, "
          f"{len(obj.vertex_groups)} vertex groups, armature={obj.find_armature()}")
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=0.000001)
    print(f"Welded vertices={len(bm.verts)} boundary edges={sum(e.is_boundary for e in bm.edges)} "
          f"edges with >2 faces={sum(len(e.link_faces) > 2 for e in bm.edges)}")
    unseen = set(bm.verts)
    sizes = []
    while unseen:
        vert = unseen.pop()
        queue = [vert]
        count = 0
        while queue:
            current = queue.pop()
            count += 1
            for edge in current.link_edges:
                other = edge.other_vert(current)
                if other in unseen:
                    unseen.remove(other)
                    queue.append(other)
        sizes.append(count)
    sizes.sort(reverse=True)
    print(f"Connected components={len(sizes)}, largest vertex counts={sizes[:12]}")
    bm.free()
    mod = obj.modifiers.new("Decimation feasibility only", "DECIMATE")
    mod.ratio = 0.12
    evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    reduced = evaluated.to_mesh()
    reduced.calc_loop_triangles()
    bounds = tuple(round(v, 6) for v in obj.dimensions)
    lengths = [max(v.co[i] for v in reduced.vertices) - min(v.co[i] for v in reduced.vertices) for i in range(3)]
    print(f"Decimate 12%: {len(reduced.loop_triangles)} triangles, bounding box {bounds} -> "
          f"{tuple(round(v, 6) for v in lengths)} meters in Blender axes")
    evaluated.to_mesh_clear()
