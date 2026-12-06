"""Export a position/normal mesh at 12% of the original triangles for the POC."""
import sys
from pathlib import Path
import bpy

source, target = map(Path, sys.argv[sys.argv.index("--") + 1:])
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(source))
obj = next(item for item in bpy.context.scene.objects if item.type == "MESH")
bpy.context.view_layer.objects.active = obj
mod = obj.modifiers.new("Collapse to 48k", "DECIMATE")
mod.ratio = 0.12
bpy.ops.object.modifier_apply(modifier=mod.name)
obj.data.materials.clear()
bpy.ops.export_scene.gltf(filepath=str(target), export_format="GLB", export_materials="NONE",
                          export_texcoords=False, export_animations=False)
print(f"{len(obj.data.polygons)} triangles")
