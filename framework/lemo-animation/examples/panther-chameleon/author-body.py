"""Original VT Clips mesh. Blender --background --python author-body.py."""
from math import cos, sin, pi, exp
from pathlib import Path
import bpy

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
# Longitudinal sections: x, center height, dorsal rise, belly depth, flank width.
profile = [
    (-.78,.00,.074,.061,.060),(-.64,.035,.161,.112,.125),
    (-.46,.084,.265,.209,.189),(-.24,.099,.347,.264,.213),
    (.01,.093,.356,.265,.226),(.21,.111,.299,.205,.204),
    (.38,.142,.201,.120,.140),(.50,.195,.259,.142,.184),
    (.63,.239,.251,.157,.210),(.76,.241,.207,.149,.212),
    (.89,.221,.132,.127,.173),(1.01,.205,.091,.109,.125),
    (1.10,.202,.069,.080,.072),(1.137,.203,.037,.047,.032),
]
vertices = []
faces = []
sides = 40
for x, center, crown, belly, width in profile:
    for j in range(sides):
        a = 2*pi*j/sides
        c, s = cos(a), sin(a)
        crest = max(0, c)**16 * (.070*exp(-((x-.54)/.21)**2)+.023*exp(-((x+.17)/.38)**2))
        ridge = .045*exp(-((abs(s)-.78)/.20)**2)*exp(-((x-.89)/.22)**2)*max(0,c)
        y = center + c*(crown if c>=0 else belly)+crest+ridge
        z = width*s*(1+.09*max(0,-c))
        vertices.append((x,-z,y))
for i in range(len(profile)-1):
    for j in range(sides):
        a=i*sides+j
        b=i*sides+(j+1)%sides
        faces.append((a,b,b+sides,a+sides))
faces.extend([tuple(reversed(range(sides))), tuple(range(len(vertices)-sides,len(vertices)))])
mesh = bpy.data.meshes.new('Trunk, casque, face and lower jaw')
mesh.from_pydata(vertices,[],faces)
mesh.update()
body = bpy.data.objects.new('La authored body',mesh)
bpy.context.collection.objects.link(body)
bpy.context.view_layer.objects.active=body
body.select_set(True)
sub=body.modifiers.new('Sculpt surface subdivision','SUBSURF')
sub.levels=3
bpy.ops.object.modifier_apply(modifier=sub.name)
for polygon in body.data.polygons:
    polygon.use_smooth=True
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.normals_make_consistent(inside=False)
bpy.ops.object.mode_set(mode='OBJECT')

def blend(a,b,t):
    return tuple(v+(w-v)*t for v,w in zip(a,b))

def hermite(a,b,x):
    t=max(0,min(1,(x-a)/(b-a)))
    return t*t*(3-2*t)

tints={
    'lime':(.40,.54,.11), 'green':(.105,.48,.26), 'turquoise':(.045,.40,.32),
    'blue':(.044,.23,.30), 'ivory':(.69,.70,.34), 'mouth':(.069,.18,.12),
}
colors=body.data.color_attributes.new(name='COLOR_0',type='FLOAT_COLOR',domain='POINT')
body.data.color_attributes.active_color=colors
for v in body.data.vertices:
    x,z,y=v.co
    top=hermite(.02,.52,y)
    tint=blend(tints['lime'],tints['green'],top)
    if x<.48:
        ribbon=.52+.48*sin(x*30.7+1.8*sin(y*6.1)+z*9+.33*cos(x*46))
        tint=blend(tint,tints['turquoise'],ribbon*.69)
        tint=blend(tint,tints['blue'],hermite(.78,.985,ribbon)*top*.62)
        stripe=.075+.026*sin(x*9.0)+.013*sin(x*31)
        tint=blend(tint,tints['ivory'],(1-hermite(.011,.036,abs(y-stripe)))*hermite(.071,.155,abs(z))*.63)
    else:
        tint=blend(tint,tints['turquoise'],hermite(.12,.45,y)*.47)
        jaw=.156+.035*hermite(.74,1.09,x)-.026*sin((x-.53)*6)
        tint=blend(tint,tints['mouth'],(1-hermite(.003,.017,abs(y-jaw)))*hermite(.52,.66,x)*.85)
        nostril=exp(-((x-1.022)/.021)**2-((y-.239)/.016)**2)
        tint=blend(tint,tints['mouth'],nostril*.80)
    grain=.019*sin(x*109+sin(y*115)*2.3)*sin(z*143+y*67)
    colors.data[v.index].color=(*[max(0,c+grain) for c in tint],1)
path=Path(__file__).resolve().parent/'public'/'la-body.glb'
bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_vertex_color='ACTIVE',export_all_vertex_colors=True)
