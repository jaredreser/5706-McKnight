"""Render the exported Three.js model using Blender CPU Cycles.

Usage:
  blender -b --python scripts/render_previews.py -- --scene /tmp/mcknight-preview/scene.json --output dist/previews

This renders the actual model. It does not edit or reproduce the reference photos.
"""
import argparse
import json
import math
import os
import pathlib
import subprocess
import shutil
import sys
import time

import bpy
from mathutils import Vector

argsv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
p = argparse.ArgumentParser()
p.add_argument('--scene', default='/tmp/mcknight-preview/scene.json')
p.add_argument('--output', default='dist/previews')
p.add_argument('--views', default='front,aerial,yard,plan')
p.add_argument('--samples', type=int, default=24)
p.add_argument('--width', type=int, default=1500)
p.add_argument('--height', type=int, default=950)
p.add_argument('--validate-only', action='store_true')
args = p.parse_args(argsv)
source = json.loads(pathlib.Path(args.scene).read_text())
out = pathlib.Path(args.output).resolve(); out.mkdir(parents=True, exist_ok=True)
temporary = pathlib.Path(args.scene).resolve().parent
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)

def xyz(v):
    # Proper rotation, preserving winding and scale: X-right, Y-north, Z-up.
    return (v[0], -v[2], v[1])

image_cache = {}
def property_color_aov(nodes, links, policy=None):
    """Export the color exemption separately, then desaturate after lighting.

    Three.js uses final display RGB. This offline compositor approximates that
    stage before Blender's display transform, with the same ownership boundary.
    """
    aov=nodes.new('ShaderNodeOutputAOV');aov.name='PropertyKeepColor';aov.aov_name='PropertyKeepColor'
    aov.inputs['Value'].default_value=0 if policy else 1
    if not policy or policy['mode']=='always-gray':return
    position=nodes.new('ShaderNodeNewGeometry');axes=nodes.new('ShaderNodeSeparateXYZ')
    links.new(position.outputs['Position'],axes.inputs[0])
    lot=policy['lot'];terms=[]
    # Blender Y is negative Three Z; all bounds are inclusive.
    for axis,operation,bound in [('X','GREATER_THAN',lot['x0']-1e-6),('X','LESS_THAN',lot['x1']+1e-6),('Y','GREATER_THAN',-lot['z1']-1e-6),('Y','LESS_THAN',-lot['z0']+1e-6)]:
        compare=nodes.new('ShaderNodeMath');compare.operation=operation
        links.new(axes.outputs[axis],compare.inputs[0]);compare.inputs[1].default_value=bound;terms.append(compare.outputs[0])
    result=terms[0]
    for term in terms[1:]:
        multiply=nodes.new('ShaderNodeMath');multiply.operation='MULTIPLY'
        links.new(result,multiply.inputs[0]);links.new(term,multiply.inputs[1]);result=multiply.outputs[0]
    links.new(result,aov.inputs['Value'])

def image_for(info):
    file = info['file']
    if file not in image_cache:
        image_cache[file] = bpy.data.images.load(file, check_existing=True)
    return image_cache[file]

def texture_coordinates(nodes, links, info, texture):
    """Apply the exported Three.js UV matrix, including repeat and offset."""
    uv=nodes.new('ShaderNodeTexCoord')
    matrix=info.get('matrix')
    if matrix is None:
        sx,sy=info.get('repeat',[1,1]);tx,ty=info.get('offset',[0,0])
        a=info.get('rotation',0);c,s=math.cos(a),math.sin(a)
        matrix=[sx*c,-sy*s,0,sx*s,sy*c,0,tx,ty,1]
    combine=nodes.new('ShaderNodeCombineXYZ')
    for axis,coefficients,offset in [('X',(matrix[0],matrix[3],0),matrix[6]),('Y',(matrix[1],matrix[4],0),matrix[7])]:
        dot=nodes.new('ShaderNodeVectorMath');dot.operation='DOT_PRODUCT'
        links.new(uv.outputs['UV'],dot.inputs[0]);dot.inputs[1].default_value=coefficients
        add=nodes.new('ShaderNodeMath');add.operation='ADD';add.inputs[1].default_value=offset
        links.new(dot.outputs['Value'],add.inputs[0]);links.new(add.outputs[0],combine.inputs[axis])
    links.new(combine.outputs['Vector'],texture.inputs['Vector'])

def material(data):
    mat = bpy.data.materials.new(data['name'] + '_' + str(data['id']))
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    if source.get('propertyColor'):property_color_aov(nodes,links,data.get('propertyColor'))
    bsdf = nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*data['color'], 1)
    bsdf.inputs['Roughness'].default_value = data['roughness']
    bsdf.inputs['Metallic'].default_value = data['metalness']
    if 'Coat Weight' in bsdf.inputs:
        bsdf.inputs['Coat Weight'].default_value = data['clearcoat']
        bsdf.inputs['Coat Roughness'].default_value = data['clearcoatRoughness']
    vertex = nodes.new('ShaderNodeVertexColor'); vertex.layer_name = 'Color'
    multiply = nodes.new('ShaderNodeMixRGB'); multiply.blend_type='MULTIPLY'; multiply.inputs[0].default_value=1
    multiply.inputs[1].default_value=(*data['color'],1)
    links.new(vertex.outputs['Color'],multiply.inputs[2])
    albedo = multiply.outputs[0]
    texture = None
    if data.get('map'):
        texture=nodes.new('ShaderNodeTexImage'); texture.image=image_for(data['map']); texture.extension='REPEAT'
        texture.interpolation='Linear'
        texture_coordinates(nodes,links,data['map'],texture)
        mix=nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
        links.new(albedo,mix.inputs[1]);links.new(texture.outputs['Color'],mix.inputs[2]);albedo=mix.outputs[0]
        if data['transparent']:
            links.new(texture.outputs['Alpha'],bsdf.inputs['Alpha'])
    links.new(albedo,bsdf.inputs['Base Color'])
    if data.get('unlit'):
        emission=nodes.new('ShaderNodeEmission');emission.inputs['Strength'].default_value=1
        links.new(albedo,emission.inputs['Color'])
        links.new(emission.outputs[0],nodes.get('Material Output').inputs['Surface'])
        return mat
    if data.get('bumpMap') and data.get('bumpScale'):
        height=texture
        if height is None or data['bumpMap']['file'] != data.get('map',{}).get('file'):
            height=nodes.new('ShaderNodeTexImage');height.image=image_for(data['bumpMap']);height.extension='REPEAT'
            texture_coordinates(nodes,links,data['bumpMap'],height)
        bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=0.35;bump.inputs['Distance'].default_value=data['bumpScale']
        links.new(height.outputs['Color'],bump.inputs['Height']);links.new(bump.outputs['Normal'],bsdf.inputs['Normal'])
    if data['transparent'] and not texture:
        bsdf.inputs['Alpha'].default_value=data['opacity']
    return mat

materials=[material(m) for m in source['materials']]
attribute_errors=[]
for data in source['meshes']:
    positions=data['positions']; indices=data['triangles']
    vertices=[xyz(positions[i:i+3]) for i in range(0,len(positions),3)]
    faces=[indices[i:i+3] for i in range(0,len(indices),3)]
    mesh=bpy.data.meshes.new(data['name']); mesh.from_pydata(vertices,[],faces);mesh.update()
    obj=bpy.data.objects.new(data['name'],mesh);bpy.context.collection.objects.link(obj)
    if source.get('sceneMode')in ('parents-bath-review','desk-review','living-review') and data['name'].endswith(' ceiling'):
        # Admit the same overhead daylight as in the other interior previews,
        # while allowing the ceiling to appear in the mirror.
        obj.visible_shadow=False
        obj.visible_diffuse=False
    if data['name']=='blue-sky-dome':
        # The browser's unlit background does not block the sun or illuminate
        # nearby meshes. Preserve that behavior with the actual colored dome.
        obj.visible_shadow=False;obj.visible_diffuse=False;obj.visible_glossy=False
        obj.visible_transmission=False;obj.visible_volume_scatter=False
    obj.data.materials.append(materials[data['material']])
    mesh.uv_layers.new(name='UVMap')
    mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='CORNER')
    # Creating a second CustomData layer can invalidate an earlier RNA handle.
    uv=mesh.uv_layers['UVMap']
    color=mesh.color_attributes['Color']
    uvs=data['uvs']; colors=data['colors']; normals=data['normals']
    for loop in mesh.loops:
        i=loop.vertex_index
        uv.data[loop.index].uv=(uvs[i*2],uvs[i*2+1])
        color.data[loop.index].color=colors[i*4:i*4+4]
    for poly in mesh.polygons: poly.use_smooth=True
    try:
        mesh.normals_split_custom_set_from_vertices([xyz(normals[i:i+3]) for i in range(0,len(normals),3)])
    except (AttributeError,RuntimeError):
        # Geometric fallback only for Blender versions without custom normals.
        for poly in mesh.polygons: poly.use_smooth=False
    if args.validate_only:
        uv=mesh.uv_layers['UVMap'];color=mesh.color_attributes['Color']
        for loop in mesh.loops:
            i=loop.vertex_index
            a=uv.data[loop.index].uv;b=color.data[loop.index].color
            if max(abs(a[j]-uvs[i*2+j]) for j in range(2))>0.0001 or max(abs(b[j]-colors[i*4+j]) for j in range(4))>0.0001:
                attribute_errors.append({'name':data['name'],'loop':loop.index,'uv_actual':list(a),'uv_expected':uvs[i*2:i*2+2],'color_actual':list(b),'color_expected':colors[i*4:i*4+4]})
                break

if args.validate_only:
    print('ATTRIBUTE_VALIDATION '+json.dumps({'meshes':len(source['meshes']),'errors':attribute_errors}),flush=True)
    sys.exit(1 if attribute_errors else 0)

for data in source.get('lines',[]):
    curve=bpy.data.curves.new(data['name'],'CURVE');curve.dimensions='3D';curve.resolution_u=1;curve.bevel_depth=0.003;curve.bevel_resolution=0
    pts=data['points'];spline=curve.splines.new('POLY');spline.points.add(len(pts)//3-1)
    for i,point in enumerate(spline.points):point.co=(*xyz(pts[i*3:i*3+3]),1)
    obj=bpy.data.objects.new(data['name'],curve);bpy.context.collection.objects.link(obj)
    mat=bpy.data.materials.new('paving joint');mat.diffuse_color=(*data['color'],1)
    if source.get('propertyColor'):
        mat.use_nodes=True;mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*data['color'],1)
        property_color_aov(mat.node_tree.nodes,mat.node_tree.links)
    obj.data.materials.append(mat)

scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.device='CPU'
scene.cycles.samples=args.samples;scene.cycles.use_denoising=False
scene.cycles.use_adaptive_sampling=True;scene.cycles.adaptive_threshold=0.06
scene.cycles.max_bounces=6;scene.cycles.diffuse_bounces=3;scene.cycles.glossy_bounces=3
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB'
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=0.05
if source.get('propertyColor'):
    aov=bpy.context.view_layer.aovs.add();aov.name='PropertyKeepColor';aov.type='VALUE'
    scene.use_nodes=True;nodes=scene.node_tree.nodes;nodes.clear();links=scene.node_tree.links
    render=nodes.new('CompositorNodeRLayers');gray=nodes.new('CompositorNodeRGBToBW');mix=nodes.new('CompositorNodeMixRGB');output=nodes.new('CompositorNodeComposite')
    links.new(render.outputs['Image'],gray.inputs[0]);links.new(render.outputs['PropertyKeepColor'],mix.inputs[0])
    links.new(gray.outputs[0],mix.inputs[1]);links.new(render.outputs['Image'],mix.inputs[2]);links.new(mix.outputs[0],output.inputs[0])
world=bpy.data.worlds.new('Daylight sky');scene.world=world;world.use_nodes=True
nodes=world.node_tree.nodes;links=world.node_tree.links
background=nodes.get('Background');background.inputs['Strength'].default_value=0.08
sky=nodes.new('ShaderNodeTexSky');sky.sky_type='NISHITA';sky.sun_disc=False;sky.sun_elevation=math.radians(40);sky.sun_rotation=math.radians(130);sky.air_density=1;sky.dust_density=0.35
links.new(sky.outputs['Color'],background.inputs['Color'])

def aim(obj,target):
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()

sun_data=bpy.data.lights.new('Late morning sun','SUN');sun_data.energy=2.5;sun_data.angle=math.radians(2.0);sun_data.color=(1.0,0.93,0.81)
sun=bpy.data.objects.new('Late morning sun',sun_data);bpy.context.collection.objects.link(sun);sun.location=xyz((-18,29,19));aim(sun,xyz((-1,0,-10)))
fill_data=bpy.data.lights.new('Soft sky fill','AREA');fill_data.energy=550;fill_data.shape='DISK';fill_data.size=30;fill_data.color=(0.76,0.86,1)
fill=bpy.data.objects.new('Soft sky fill',fill_data);bpy.context.collection.objects.link(fill);fill.location=xyz((24,12,-14));aim(fill,xyz((0,0,-7)))

camera_data=bpy.data.cameras.new('Preview camera');camera=bpy.data.objects.new('Preview camera',camera_data);bpy.context.collection.objects.link(camera);scene.camera=camera
camera_data.clip_start=0.05;camera_data.clip_end=500;camera_data.lens=40;camera_data.sensor_width=36
detail_fill=None
if source.get('sceneMode') in ('room-photo-review','wardrobe-details','closet-toy-display-details','tv-room-photo-review','parents-bath-review','office-review','desk-review','living-review','child-review','property-details','front-entry-details','rear-window-review'):
    # Soft photographic fill exposes the small interior details. This belongs
    # only to the offline review setup, not to the interactive scene geometry.
    detail_data=bpy.data.lights.new('Interior review soft fill','AREA');detail_data.energy=125;detail_data.shape='DISK';detail_data.size=2.4;detail_data.color=(1.0,.97,.91)
    detail_fill=bpy.data.objects.new('Interior review soft fill',detail_data);bpy.context.collection.objects.link(detail_fill)
if source.get('sceneMode')=='living-review':
    sun_data.energy=.48
    scene.cycles.use_light_tree=True
    for pos,target,power in [((-.42,2.6,-3.7),(-1.25,1.3,-2.2),52),((-3.68,2.48,-3.37),(-2.52,1.23,-2.16),68),((-2.54,2.48,-5.16),(-2,1,-6.5),77)]:
        lamp=bpy.data.lights.new('Front room daylight','AREA');lamp.energy=power;lamp.shape='DISK';lamp.size=1.58
        fixture=bpy.data.objects.new('Front room daylight',lamp);bpy.context.collection.objects.link(fixture)
        fixture.location=xyz(pos);aim(fixture,xyz(target));fixture.visible_glossy=False
    scene.cycles.diffuse_bounces=2
    scene.cycles.sample_clamp_indirect=.55
if source.get('sceneMode')=='desk-review':
    sun_data.energy=.38
    scene.cycles.use_light_tree=True
    for pos,target,power in [((1.35,2.58,-5.4),(2,1.3,-4.17),39),((1.46,2.2,-2.18),(2,1.7,-4.17),33),((-1.6,2.5,-3.3),(-3,1,-4),92)]:
        lamp=bpy.data.lights.new('Hall daylight','AREA');lamp.energy=power;lamp.shape='DISK';lamp.size=1.48
        fixture=bpy.data.objects.new('Hall daylight',lamp);bpy.context.collection.objects.link(fixture)
        fixture.location=xyz(pos);aim(fixture,xyz(target));fixture.visible_glossy=False
    scene.cycles.diffuse_bounces=2
    scene.cycles.sample_clamp_indirect=.52
if source.get('sceneMode')=='child-review':
    sun_data.energy=.48
    scene.cycles.use_light_tree=True
    for pos,target,power in [((7.45,2.2,-3.93),(4.18,1.42,-3.45),40),((4.8,2.61,-2.86),(4.63,1.2,-4.7),43),((3.7,2.6,-3.2),(2.56,1.34,-2.95),15)]:
        lamp=bpy.data.lights.new('Neutral daylight','AREA');lamp.energy=power;lamp.shape='DISK';lamp.size=1.63
        fixture=bpy.data.objects.new('Neutral daylight',lamp);bpy.context.collection.objects.link(fixture)
        fixture.location=xyz(pos);aim(fixture,xyz(target));fixture.visible_glossy=False
    scene.cycles.diffuse_bounces=1
    scene.cycles.sample_clamp_indirect=.42
if source.get('sceneMode')=='office-review':
    # Diffuse light from the east window and a broad, warm ceiling bounce.
    for label,loc,target,diameter,energy,tint in [
        ('east window',(7.52,1.94,-7.16),(4.48,1.48,-6.23),1.74,56,(.83,.92,1)),
        ('office ceiling',(5.29,2.67,-7.28),(4.73,1.18,-6.54),1.58,22,(1,.87,.71)),
        ('floor bounce',(5.43,.65,-7.46),(4.31,1.42,-6.05),1.31,9,(1,.79,.66))
    ]:
        light=bpy.data.lights.new(label,'AREA');light.energy=energy;light.shape='DISK';light.size=diameter;light.color=tint
        soft=bpy.data.objects.new(label,light);bpy.context.collection.objects.link(soft)
        soft.location=xyz(loc);aim(soft,xyz(target));soft.visible_glossy=False
    scene.cycles.diffuse_bounces=1
    scene.cycles.sample_clamp_indirect=.6
if source.get('sceneMode')=='entrance-hall':
    # The narrow hall gets diffuse daylight from the porch and two rooms.
    # Approximate that bounce for the offline camera with broad soft sources.
    for label,pos,target,size,watts,color in [
        ('porch',(1.32,1.9,-2.42),(1.4,2.1,-5.5),1.3,42,(.91,.95,1)),
        ('living',(-.12,1.8,-4.2),(1.85,1.55,-5.4),1.65,34,(.98,.96,.93)),
        ('family',(-.14,1.82,-7.46),(1.42,1.52,-8.45),.95,39,(1,.76,.54)),
        ('hall',(1.4,1.96,-5.89),(1.35,1.51,-8.21),1.30,18,(.93,.96,1)),
        ('interior',(1.31,1.26,-6.15),(1.35,2.6,-6.76),1.20,11,(1,.95,.87))
    ]:
        lamp=bpy.data.lights.new(label,'AREA');lamp.energy=watts*.23;lamp.shape='DISK';lamp.size=size;lamp.color=color
        soft=bpy.data.objects.new(label,lamp);bpy.context.collection.objects.link(soft);soft.location=xyz(pos);aim(soft,xyz(target))
    scene.cycles.use_light_tree=True
    scene.cycles.diffuse_bounces=1
    scene.cycles.sample_clamp_indirect=.85
views={
    'closet-rail':{'position':(4.60,1.87,-3.53),'target':(4.60,1.75,-5.19),'lens':32},
    'family-frames':{'position':(3.54,1.46,-3.17),'target':(2.64,1.292,-3.15),'lens':36},
    'painted-shirt':{'position':(4.60,1.85,-4.42),'target':(4.60,1.81,-5.19),'lens':25},
    'family-entrance':{'position':(1.35,1.57,.68),'target':(1.35,1.58,-2.22),'lens':27},
    'brass-pulls':{'position':(1.49,1.49,-1.13),'target':(1.20,1.385,-2.22),'lens':38},
    'garage-hammock':{'position':(-.56,1.47,-17.76),'target':(-2.20,1.37,-22.55),'lens':29},
    'woven-cedar':{'position':(-.15,1.24,-26.32),'target':(1.45,1.0,-29.78),'lens':35},
    'living':{'position':(-1.65,1.915,-6.283),'target':(-1.67,1.343,-2.42),'vfov':53},
    'carving':{'position':(-0.757,1.874,-3.477),'target':(0.15,1.611,-2.702),'vfov':39},
    'green-chair':{'position':(-0.393,1.52,-4.15),'target':(-0.607,0.885,-2.57),'vfov':50},
    'silver':{'position':(-1.501,1.694,-3.23),'target':(-1.577,1.3437,-2.252),'vfov':36},
    'dresser':{'position':(-2.757,1.658,-4.535),'target':(-2.679,1.404,-2.215),'vfov':53},
    'carriage':{'position':(-2.637,1.622,-2.89),'target':(-2.679,1.4782,-2.319),'vfov':35},
    'hatchling':{'position':(-3.777,1.442,-2.87),'target':(-3.716,1.3227,-2.305),'vfov':23},
    'round-cabinet':{'position':(-4.017,1.422,-3.56),'target':(-3.731,0.9551,-2.28),'vfov':47},
    'hall-desk':{'position':(0.125,1.644,-4.17),'target':(2.1,1.3596,-4.17),'vfov':61},
    'hall-keepsakes':{'position':(1.326,1.577,-4.114),'target':(2.025,1.3941,-4.176),'vfov':36},
    'centaur':{'position':(1.43,1.43,-4.16),'target':(2.047,1.4121,-4.329),'vfov':42},
    'crystal-bowl':{'position':(1.528,1.512,-3.935),'target':(2.05,1.2533,-4.027),'vfov':29},
    'birds-left':{'position':(1.507,2.009,-5.001),'target':(2.256,1.9955,-5.001),'vfov':33},
    'birds-right':{'position':(1.507,2.009,-3.339),'target':(2.256,1.9955,-3.339),'vfov':33},
    'child-room':{'position':(4.135,1.965,-3.54),'target':(7.4,1.5703,-3.31),'vfov':60},
    'bulletin':{'position':(5.99,2.075,-2.799),'target':(7.735,1.9386,-2.8),'vfov':37},
    'child-desk':{'position':(5.94,1.872,-2.764),'target':(6.26,1.5174,-4.54),'vfov':56},
    'dolls':{'position':(6.28,1.579,-3.62),'target':(6.403,1.4655,-4.5),'vfov':32},
    'red-shelves':{'position':(4.135,1.665,-3.571),'target':(2.6,1.4121,-3.057),'vfov':68},
    'barn':{'position':(3.963,2.15,-3.252),'target':(2.65,2.0353,-3.035),'vfov':48},
    'alphie':{'position':(3.48,1.065,-3.37),'target':(2.65,0.9834,-3.37),'vfov':32},
    'closet-games':{'position':(4.801,0.881,-3.975),'target':(4.815,0.6679,-5.166),'vfov':29},
    'smu':{'position':(4.953,0.814,-4.5),'target':(4.965,0.7606,-5.24),'vfov':23},
    'dinosaur':{'position':(3.426,2.169,-3.238),'target':(2.63,2.0439,-2.532),'vfov':28},
    'toy-plane':{'position':(3.478,0.74,-3.59),'target':(2.65,0.639,-3.466),'vfov':28},
    'desk-toys':{'position':(4.075,0.874,-4.290),'target':(5.084,0.7190,-4.149),'vfov':42},
    'office-bowl':{'position':(6.35,1.72,-8.141),'target':(6.317,1.649,-8.535),'lens':31},
    'office-desk':{'position':(6.058,1.965,-8.041),'target':(4.56,1.583,-6.288),'lens':21},
    'office-computer':{'position':(4.885,1.69,-7.49),'target':(4.04,1.39,-6.715),'lens':29},
    'office-phone':{'position':(5.77,1.691,-6.63),'target':(5.328,1.261,-6.023),'lens':40},
    'office-hutch':{'position':(5.62,1.93,-7.474),'target':(4.923,1.891,-5.869),'lens':22.6},
    'office-printer':{'position':(4.82,1.683,-7.685),'target':(3.99,1.345,-7.36),'lens':42},
    'office-incense':{'position':(5.244,1.421,-8.031),'target':(5.241,1.308,-8.547),'lens':41},
    'office':{'position':(6.2,1.965,-6.04),'target':(6.024,1.491,-8.58),'lens':23},
    'parents-bath':{'position':(6.525,1.483,-11.593),'target':(6.444,1.390,-10.527),'lens':12.8},
    'bath-counter':{'position':(6.963,1.940,-11.43),'target':(6.778,1.371,-10.495),'lens':23.5},
    'bath-picture':{'position':(6.897,1.626,-11.122),'target':(7.288,1.491,-10.556),'lens':29},
    'bath-stool':{'position':(6.876,1.137,-11.607),'target':(6.508,.786,-10.727),'lens':29},
    'parents':{'position':(5.57,1.887,-13.154),'target':(5.728,1.412,-15.35),'lens':17},
    'vanity':{'position':(5.85,2.039,-13.14),'target':(7.5,1.493,-13.82),'lens':18.5},
    'needlepoint':{'position':(4.786,1.8,-13.932),'target':(4.198,1.237,-15.235),'lens':24},
    'lacquer-box':{'position':(6.974,1.801,-14.175),'target':(7.392,1.41,-14.155),'lens':44},
    'flacons':{'position':(6.91,1.62,-13.85),'target':(7.428,1.469,-13.576),'lens':37},
    'tall-chest':{'position':(6.08,1.77,-15.166),'target':(5.756,1.476,-12.59),'lens':25},
    'stereo-wall':{'position':(-2.96,1.71,-9.89),'target':(-.02,1.56,-9.94),'lens':29},
    'yamaha':{'position':(-.597,1.963,-10.718),'target':(-.14,1.31,-10.81),'lens':41},
    'mcintosh':{'position':(-3.46,1.525,-9.45),'target':(-3.5,.989,-11.075),'lens':35},
    'tv-window':{'position':(-1.48,1.656,-8.055),'target':(-2.17,1.241,-10.91),'lens':27},
    'patio-shelf':{'position':(-1.33,1.755,-10.23),'target':(-3.118,1.71,-13.38),'lens':51},
    'pink-pillows':{'position':(-1.96,1.61,-10.424),'target':(-1.846,1.186,-7.39),'lens':27},
    'remotes':{'position':(-.644,1.635,-8.291),'target':(-.597,.911,-7.29),'lens':36},
    'breakfast-view':{'position':(-2.24,1.846,-9.209),'target':(-5.81,1.482,-10.29),'lens':33},
    'east-cupboard':{'position':(-2.95,1.38,-9.17),'target':(.06,1.12,-9.545),'lens':33},
    'tv-room-weave':{'position':(-2.92,2.48,-8.11),'target':(-.89,.66,-9.37),'lens':23},
    'driveway-clock':{'position':(-8.53,1.51,6.20),'target':(-9.24,.494,4.55),'lens':36},
    'timber-glider':{'position':(3.82,1.24,-21.74),'target':(3.23,1.06,-18.88),'lens':35},
    'yellow-trapeze':{'position':(1.69,1.34,-20.51),'target':(1.89,1.57,-18.02),'lens':34},
    'kitchen-photo-update':{'position':(-5.27,2.05,-7.23),'target':(-6.90,1.58,-8.65),'lens':18},
    'kitchen-peninsula':{'position':(-5.32,1.98,-7.92),'target':(-6.32,1.70,-9.96),'lens':22},
    'breakfast-nook':{'position':(-4.92,1.995,-10.53),'target':(-6.45,1.60,-11.82),'lens':20},
    'breakfast-buffet':{'position':(-5.20,1.985,-10.65),'target':(-6.98,1.60,-12.205),'lens':29},
    'breakfast-child-table':{'position':(-4.42,1.665,-10.96),'target':(-5.02,1.08,-12.08),'lens':27},
    'kitchen-cooktop':{'position':(-5.50,2.05,-8.40),'target':(-6.80,1.63,-7.22),'lens':26},
    'kitchen-sink-detail':{'position':(-6.00,2.05,-8.72),'target':(-7.34,1.44,-8.28),'lens':34},
    'kitchen-1987':{'position':(-5.16,1.96,-8.63),'target':(-7.40,1.57,-8.40),'lens':22},
    'kitchen-1981':{'position':(-5.16,1.96,-8.63),'target':(-7.40,1.57,-8.40),'lens':22},
    'quasar':{'position':(-6.10,1.79,-7.92),'target':(-7.31,1.54,-7.45),'lens':31},
    'breakfast-1981':{'position':(-4.40,2.00,-10.08),'target':(-6.38,1.40,-10.77),'lens':24},
    'lawn-chair':{'position':(1.28,1.10,-16.82),'target':(.70,.61,-15.30),'lens':31},
    'oval-dining':{'position':(-4.61,1.915,-2.50),'target':(-5.88056053811659,1.477,-4.25),'vfov':64},
    'dining-detail':{'position':(-4.57,1.915,-5.99),'target':(-5.88056053811659,1.25,-4.25),'lens':26},
    'courtyard-glazing':{'position':(-.31,1.55,-16.45),'target':(-.89,1.57,-11.5),'lens':28},
    'backyard-north':{'position':(1.0,1.70,-22),'target':(-1.78,1.63,-13.5),'lens':26},
    'garage-side-entry':{'position':(.15,1.55,-20.6),'target':(-4.33,1.49,-23.27),'lens':30},
    'entrance-hall':{'position':(1.16,2.275,-2.32),'target':(1.29,2.035,-8.19),'lens':48},
    'hall-left-pane':{'position':(.825,2.27,-2.32),'target':(1.23,2.10,-8.19),'lens':46},
    'hall-right-pane':{'position':(1.88,2.31,-2.32),'target':(1.67,2.26,-8.19),'lens':48},
    'hall-walk':{'position':(1.35,1.965,-3.1),'target':(1.35,1.685,-8.19),'lens':34},
    'hall-closet':{'position':(1.36,1.68,-5.42),'target':(1.36,1.62,-8.19),'lens':23},
    'front-entry-1981':{'position':(1.35,1.61,1.06),'target':(1.35,1.595,-2.18),'lens':31.5},
    'front-entry-1987':{'position':(1.35,1.61,1.06),'target':(1.35,1.595,-2.18),'lens':31.5},
    'front-entry-recess':{'position':(.46,1.60,-.43),'target':(1.39,1.586,-1.94),'lens':18.5},
    'front-entry-open':{'position':(1.35,1.61,.47),'target':(1.35,1.595,-2.18),'lens':25},
    'family-crib-1981-v33':{'position':(-.95,1.68,-9.43),'target':(-3.27,1.05,-8.35),'lens':31},
    'dresser-lamp-1981-v33':{'position':(5.60,1.56,-2.93),'target':(5.98,1.44,-4.45),'lens':48},
    'patio-cushions-1987-v33':{'position':(-1.25,1.20,-13.14),'target':(-.80,.89,-12.35),'lens':37},
    'blue-patio-1987-v33':{'position':(-3.0,2.20,-17.6),'target':(-.80,1.34,-13.65),'lens':31},
    'blue-sky-walk-v33':{'position':(1.35,1.62,8.8),'target':(1.35,2.4,-1.0),'lens':28},
    'blue-patio-1987-v32':{'position':(-3.0,2.20,-17.6),'target':(-.80,1.34,-13.65),'lens':31},
    'patio-cushion-detail-1987-v32':{'position':(-1.25,1.20,-13.14),'target':(-.80,.89,-12.35),'lens':37},
    'radio-flyer-1987-v32':{'position':(-.95,1.23,7.1),'target':(-2.62,.65,4.65),'lens':48},
    'red-bat-white-ball-1987-v32':{'position':(.10,1.12,-18.5),'target':(-.91,.24,-16.80),'lens':43},
    'rocking-horse-rings-1981-v32':{'position':(-.95,1.64,-9.55),'target':(-2.60,.88,-10.22),'lens':28},
    'front-entry-1981-v30':{'position':(1.35,1.70,2.05),'target':(1.35,1.58,-1.52),'lens':35},
    'front-entry-1987-v30':{'position':(1.35,1.70,2.05),'target':(1.35,1.58,-1.52),'lens':35},
    'family-room-v29':{'position':(-.55,1.965,-10.10),'target':(-2.10,1.12,-8.10),'lens':22},
    'tv-kitchen-view-v29':{'position':(-1.78,1.965,-9.30),'target':(-4.80,1.49,-9.34),'lens':25},
    'kitchen-family-overhead-v29':{'position':(-3.70,11.0,-9.20),'target':(-3.70,.50,-9.20),'lens':32},
    'tv-kitchen-view-v28':{'position':(-1.50,1.965,-9.30),'target':(-4.15,1.49,-9.34),'lens':25},
    'kitchen-snacks-v28':{'position':(-5.70,1.95,-10.65),'target':(-6.56,1.53,-12.25),'lens':45},
    'kitchen-cup-v28':{'position':(-4.55,1.53,-11.42),'target':(-5.06,1.04,-12.03),'lens':48},
    'front-1982-v27':{'position':(-3.2,2.10,13.6),'target':(0,1.92,-1.5),'lens':27},
    'front-1986-v27':{'position':(-3.2,2.10,13.6),'target':(0,1.92,-1.5),'lens':27},
    'garage-closed-v27':{'position':(-9.2,1.90,-16.25),'target':(-7.85,1.42,-21.6),'lens':25},
    'garage-open-v27':{'position':(-9.2,1.90,-16.25),'target':(-7.85,1.42,-21.6),'lens':25},
    'curb-address-v27':{'position':(-7.25,.66,14.0),'target':(-7.24,.08,12.65),'lens':30},
    'child-nursery-1982-v26':{'position':(6.60,1.965,-2.08),'target':(3.50,1.35,-3.10),'lens':23},
    'changing-table-mobile-v26':{'position':(5.30,1.80,-3.06),'target':(2.74,1.66,-3.15),'lens':24},
    'wicker-bassinet-v26':{'position':(6.35,1.72,-3.13),'target':(5.78,.80,-2.20),'lens':38},
    'baby-walker-v26':{'position':(-1.05,1.48,-9.62),'target':(-.43,.78,-10.90),'lens':33},
    'tv-room-complete-v25':{'position':(-.55,1.965,-10.10),'target':(-1.60,1.12,-8.0),'lens':22},
    'tv-corner-details-v25':{'position':(-.75,1.85,-8.85),'target':(-2.83,1.13,-7.95),'lens':33},
    'tv-telephone-v25':{'position':(-2.50,1.24,-10.00),'target':(-3.02,1.12,-8.95),'lens':32},
    'tv-room-open-floor-v25':{'position':(-1.45,7.90,-8.95),'target':(-1.45,.7,-9.0),'lens':30},
    'front-restored-v24':{'position':(-3.2,2.10,13.6),'target':(0,1.92,-1.5),'lens':27},
    'front-six-pane-v24':{'position':(5.10,1.90,3.7),'target':(4.78,1.70,-1.48),'lens':35},
    'red-bicycle-restored-v24':{'position':(-3.4,1.5,18.5),'target':(-.6,.60,15.4),'lens':48},
    'child-closet-simple-v24':{'position':(4.60,1.85,-2.95),'target':(4.60,1.78,-5.30),'lens':24},
    'child-comic-door-v24':{'position':(4.25,1.70,-3.71),'target':(5.05,.83,-3.015),'lens':44},
    'tv-room-walking':{'position':(-.12,1.965,-7.75),'target':(-1.45,1.30,-10.55),'vfov':60},
    'tv-room-rug-cabinet':{'position':(-2.9,2.10,-7.98),'target':(-.34,1.00,-9.85),'lens':25},
    'front-room-curtains':{'position':(-3.9,1.965,-6.05),'target':(-3.95,1.58,-1.85),'vfov':60},
    'wooden-tandem-swing':{'position':(5.9,1.65,-16.5),'target':(3.16,1.15,-18.91),'lens':45},
    'front-historical-street':{'position':(-11,2.7,25),'target':(3.5,3.3,-2.7),'lens':36},
    'front-historical-porch':{'position':(-1.9,2.15,9.1),'target':(-.65,1.75,-1.1),'lens':29},
    'front-historical-gable':{'position':(-19.2,2.6,10.8),'target':(-4.2,2.15,-3.4),'lens':33},
    'rear-photo-courtyard':{'position':(1.5,2.9,-19),'target':(-3.5,1.9,-12.8),'lens':26},
    'rear-photo-doors':{'position':(-.6,2.05,-16.35),'target':(-4.6,1.55,-12.8),'lens':30},
    'rear-photo-roof':{'position':(-4.0,7.9,-20),'target':(-2.6,3.7,-9.8),'lens':44},
    'wooden-swing-corrected-facing':{'position':(.42,1.65,-21.3),'target':(3.22,1.13,-18.88),'lens':44},
    'colored-family-cars':{'position':(-7.5,3.5,20.0),'target':(-.2,.95,12.75),'lens':32},
    'yellow-cable-handhold':{'position':(4.3,2.55,-22.1),'target':(6.6913,2.5673,-23.4122),'lens':45},
    'neighborhood-front':{'position':(-2.5,3.4,21.7),'target':(-2,1.7,-3),'lens':24},
    'street-west':{'position':(6,1.85,11.25),'target':(-52,2.9,7.4),'lens':31},
    'street-east':{'position':(-11,1.85,11.35),'target':(38,2.6,7.8),'lens':31},
    'neighborhood-aerial':{'position':(45,62,72),'target':(-32,0,0),'lens':34},
    'childhood-1982':{'position':(2.90,1.85,-4.52),'target':(5.65,1.10,-2.16),'lens':25},
    'childhood-1986':{'position':(2.90,1.85,-4.52),'target':(5.65,1.10,-2.16),'lens':25},
    'backyard-1982':{'position':(13,11,-32),'target':(-2,1,-20),'lens':38},
    'backyard-1986':{'position':(13,11,-32),'target':(-2,1,-20),'lens':38},
    'front':{'position':(0,2.1,24),'target':(0,1.7,-1),'lens':40},
    'aerial':{'position':(22,32,34),'target':(-1,0,-8),'lens':40},
    'yard':{'position':(0,4,-32),'target':(0,1.5,-13),'lens':31},
    'backyard':{'position':(-13,19,-38),'target':(-.4,.8,-21.6),'lens':46},
    'garage-open':{'position':(-9.0,2.6,-14.8),'target':(-7.85,1.65,-24.5),'lens':35},
    'garage-interior':{'position':(-8.8,1.86,-22.2),'target':(-6.8,1.20,-27.2),'lens':28},
    'garage-cutaway':{'position':(-17,12,-13),'target':(-7.85,.9,-25.0),'lens':45},
    'cable-car':{'position':(12.7,4.7,-18.7),'target':(6.2,2.2,-23.8),'lens':42},
    'backyard-photo':{'position':(13,11,-32),'target':(-2,1,-20),'lens':38},
    'backyard-playset-1982':{'position':(.7,2.5,-16.9),'target':(4.65,1.35,-20.75),'lens':32},
    'backyard-playset-1986':{'position':(.7,2.5,-16.9),'target':(4.65,1.35,-20.75),'lens':32},
    'child-picnic-table':{'position':(3.15,1.75,-23.75),'target':(5.25,.48,-26.10),'lens':49},
    'east-fence-photo':{'position':(5.7,1.75,-23.5),'target':(9.2,.95,-25.7),'lens':35},
    'hammock-photo':{'position':(2.8,2.6,-25.7),'target':(-2.75,1.1,-22.0),'lens':42},
    'pool-photo':{'position':(4.4,1.6,-29.0),'target':(1.55,.26,-26.35),'lens':40},
    'spring-horse':{'position':(2.0,1.7,-19.5),'target':(-.45,.65,-16.65),'lens':48},
    'horse-swing':{'position':(5.9,1.65,-16.5),'target':(3.16,1.15,-18.91),'lens':45},
    'basketball':{'position':(-11.05,.65,-17.90),'target':(-11.52,.27,-18.65),'lens':60},
    'east-wall-overview':{'position':(27.5,3.25,-9.00),'target':(7.96,1.60,-8.82),'lens':41},
    'west-wall-overview':{'position':(-26.4,2.55,-7.95),'target':(-7.91,2.42,-7.50),'lens':41},
    'west-driveway':{'position':(-10.50,1.63,-4.40),'target':(-8.42,1.94,-10.05),'lens':24},
    'north-utility-entry':{'position':(-4.18,1.70,-20.52),'target':(-5.18,1.70,-14.45),'lens':33},
    'east-side-yard':{'position':(8.84,1.96,-5.75),'target':(8.35,1.15,-9.80),'lens':23},
    'master-north-windows':{'position':(4.97,1.84,-23.15),'target':(4.84,1.62,-16.07),'lens':31},
    'blue-tricycle':{'position':(-9.7,1.2,-25.9),'target':(-10.5,.62,-27.27),'lens':40},
    'red-bicycle':{'position':(-3.4,1.5,18.5),'target':(-.6,.60,15.4),'lens':48},
    'mothers-bicycle':{'position':(-8.8,1.65,-18.5),'target':(-11.39,.90,-19.8),'lens':48},
    'roof-corner-detail':{'position':(.55,2.2,-18.75),'target':(2.35,1.65,-16.02),'lens':30},
    'roof-paired-light':{'position':(2.2,2.8,-17.9),'target':(2.415,2.55,-16.1),'lens':58},
    'childhood-room':{'position':(2.90,2.10,-4.52),'target':(5.65,1.31,-2.16),'lens':23},
    'child-headboard':{'position':(6.85,1.95,-4.60),'target':(7.05,1.48,-2.03),'lens':33},
    'child-headboard-1987-v31':{'position':(7.10,1.98,-4.10),'target':(7.10,1.76,-1.97),'lens':39},
    'child-painting-1987-v31':{'position':(6.94,2.04,-3.00),'target':(6.94,2.04,-1.82),'lens':45},
    'child-window-details':{'position':(5.8,1.95,-4.45),'target':(3.45,1.55,-2.00),'lens':27},
    'child-wardrobe':{'position':(4.60,1.55,-2.95),'target':(4.60,1.52,-5.30),'lens':36},
    'closet-toy-display':{'position':(4.60,2.64,-2.80),'target':(4.60,2.57,-5.18),'lens':38},
    'closet-toys-walking':{'position':(4.60,1.965,-4.55),'target':(4.60,2.57,-5.168),'lens':16},
    'closet-toy-scene':{'position':(4.60,2.64,-2.80),'target':(4.60,2.57,-5.18),'lens':38},
    'closet-toy-scene-walking':{'position':(4.60,1.965,-4.55),'target':(4.60,2.57,-5.168),'lens':14},
    'child-table-comic':{'position':(5.85,1.65,-2.58),'target':(5.19,.83,-2.975),'lens':44},
    'child-racing-set':{'position':(5.70,1.85,-2.10),'target':(5.05,.88,-3.27),'lens':42},
    'child-table-colored-bins':{'position':(4.10,.98,-2.00),'target':(5.05,.68,-3.22),'lens':36},
    'closet-comics':{'position':(4.62,1.56,-4.20),'target':(4.14,.77,-5.17),'lens':44},
    'family-seating':{'position':(-2.10,2.06,-7.33),'target':(-1.43,1.10,-10.72),'lens':28},
    'tv-room':{'position':(-1.48,1.95,-10.57),'target':(-1.55,1.48,-7.04),'lens':29},
    'tv-room-photo-details':{'position':(-2.50,1.70,-10.00),'target':(-1.45,1.02,-8.05),'lens':36},
    'tv-room-pillow':{'position':(-2.11,1.53,-8.28),'target':(-2.18,1.22,-7.26),'lens':50},
    'television-slideshow':{'position':(-1.59,1.38,-9.32),'target':(-1.58,.985,-10.65),'lens':46},
    'tv-room-drawings':{'position':(-1.48,2.10,-9.60),'target':(-1.48,2.10,-6.82),'lens':43},
    'kitchen-blue-tile':{'position':(-5.48,2.10,-8.36),'target':(-7.28,1.34,-8.60),'lens':33},
    'kitchen-snacks':{'position':(-5.70,1.95,-10.65),'target':(-6.56,1.53,-12.25),'lens':45},
    'kitchen-period-snacks':{'position':(-5.70,1.95,-10.65),'target':(-6.56,1.53,-12.25),'lens':45},
    'kitchen-ceramic-cookie-jar':{'position':(-4.65,1.88,-9.80),'target':(-3.84,1.56,-9.09),'lens':58},
    'kitchen-counter-details':{'position':(-4.75,2.65,-10.10),'target':(-6.60,1.10,-12.00),'lens':40},
    'kitchen-child-cups':{'position':(-4.55,1.53,-11.42),'target':(-5.06,1.04,-12.03),'lens':48},
    'white-tile-bath':{'position':(3.30,1.95,-11.65),'target':(2.88,1.39,-13.72),'lens':30},
    'plan':{'position':(-1.5,80,-4.7),'target':(-1.5,0,-4.7),'ortho':56},
    'interior':{'position':(18,24,17),'target':(0,.4,-8.8),'lens':50},
    'rooms':{'position':(0,75,-8.8),'target':(0,0,-8.8),'ortho':19.5},
    'arrival':{'position':(-25,27,41),'target':(-1,.7,-4),'lens':42},
    'mustang':{'position':(-9.2,2.8,18.8),'target':(-4.5,.72,13.77),'lens':47},
    'jeep':{'position':(.1,2.9,18.1),'target':(4.3,.95,13.72),'lens':51},
    'volvo':{'position':(-11.8,3.4,.5),'target':(-10.065,.80,-6.25),'lens':44},
    'mustang-detail':{'position':(-9.7,2.65,18.7),'target':(-4.5,.67,13.77),'lens':48},
    'mustang-emblem':{'position':(-7.40,.77,13.91),'target':(-6.664,.664,13.77),'lens':70},
    'mustang-rear':{'position':(1.2,2.55,18.0),'target':(-4.5,.70,13.77),'lens':49},
    'volvo-detail':{'position':(-14.5,2.8,-.60),'target':(-10.065,.90,-6.25),'lens':48},
    'volvo-rear':{'position':(-14.5,2.8,-12.0),'target':(-10.065,.90,-6.25),'lens':48},
    'jeep-detail':{'position':(-.1,2.65,18.1),'target':(4.3,1.00,13.72),'lens':51},
    'jeep-rear':{'position':(8.8,2.65,17.8),'target':(4.3,1.00,13.72),'lens':51},
    'utility':{'position':(-14.9,3.1,-18),'target':(-7.1,1.45,-12.8),'lens':45},
    'family-window':{'position':(-.8,2.05,-15.3),'target':(-.8,1.82,-11.51),'lens':35},
    'kitchen-interior':{'position':(-.5,14.0,-2.6),'target':(-5.65,.75,-10.7),'lens':47},
    'bathrooms':{'position':(10.5,11.0,-7.3),'target':(4.7,.7,-12.4),'lens':48},
    'tables':{'position':(-10,10,6),'target':(-3.0,.65,-4.3),'lens':43},
}
python=os.environ.get('CODEX_PRIMARY_RUNTIME_PYTHON','python3')
results=[]
prior={}
try:
    previous=json.loads((out/'provenance.json').read_text())
    for entry in previous.get('renders',[]):
        entry.setdefault('sourceHashes',previous.get('sourceHashes',{}))
        prior[entry['view']]=entry
except (FileNotFoundError,ValueError):
    pass

def save_provenance():
    # Checkpoint every finished image so a long render job can resume without
    # losing its completed views. Per-view hashes preserve their exact source.
    all_results=[prior[name] for name in views if name in prior]
    (out/'provenance.json').write_text(json.dumps({'sourceHashes':source['sourceHashes'],'assetHashes':source.get('assetHashes',{}),'renderer':'Blender '+bpy.app.version_string+' / Cycles CPU','note':'Actual exported project geometry and texture maps. Each render records its own source and image-asset hashes. Lighting and tone mapping are an offline approximation of the interactive renderer.','renders':all_results},indent=2))

for name in args.views.split(','):
    name=name.strip();v=views[name]
    camera.location=xyz(v['position'])
    if detail_fill is not None:
        # Avoid reflecting the preview light disk over the courtyard glazing.
        detail_fill.visible_glossy=source.get('sceneMode') not in ('desk-review','living-review') and name not in ('office-bowl','parents-bath','bath-counter','bath-picture','bath-stool','vanity','flacons','lacquer-box','parents','tall-chest','needlepoint','yamaha','patio-shelf','tv-window','breakfast-view','courtyard-glazing','backyard-north','kitchen-1981','kitchen-1987','quasar','breakfast-1981')
        light_position=list(v['position']);light_position[1]+=.45
        detail_fill.location=xyz(light_position);aim(detail_fill,xyz(v['target']))
        detail_fill.data.energy={'living':122,'carving':24,'green-chair':46,'silver':19,'dresser':64,'carriage':10,'hatchling':8,'round-cabinet':33,'hall-desk':83,'hall-keepsakes':17,'centaur':15,'crystal-bowl':13,'birds-left':8,'birds-right':8,'child-room':78,'bulletin':38,'child-desk':56,'dolls':22,'red-shelves':48,'barn':34,'alphie':23,'closet-games':26,'smu':21,'dinosaur':22,'toy-plane':26,'desk-toys':21,'office-bowl':19,'office-desk':48,'office-computer':17,'office-phone':11,'office-hutch':38,'office-printer':12,'office-incense':18,'office':69,'parents-bath':31,'bath-counter':13,'bath-picture':13,'bath-stool':21,'parents':68,'vanity':58,'needlepoint':42,'lacquer-box':9,'flacons':10,'tall-chest':80,'yamaha':12,'mcintosh':46,'remotes':42,'patio-shelf':28,
                                 'tv-window':84,'pink-pillows':95,'stereo-wall':89,
                                 'family-frames':56,'painted-shirt':56,'closet-rail':56}.get(name,125)
    if name in ('plan','rooms'):
        camera.rotation_euler=(0,0,0);camera_data.type='ORTHO';camera_data.ortho_scale=v['ortho']
        scene.render.resolution_x=1100;scene.render.resolution_y=1100 if name=='rooms' else 1400
    else:
        camera_data.type='PERSP';camera_data.sensor_fit='HORIZONTAL'
        camera_data.lens=36/(2*math.tan(math.radians(v['vfov'])/2)*(args.width/args.height)) if 'vfov' in v else v['lens']
        aim(camera,xyz(v['target']))
        scene.render.resolution_x=args.width;scene.render.resolution_y=args.height
    png=temporary/(name+'.png');scene.render.filepath=str(png)
    start=time.time();bpy.ops.render.render(write_still=True)
    webp=out/(name+'.webp')
    # Reduce Monte Carlo noise on interior close-ups when OIDN is unavailable.
    if (source.get('sceneMode') in ('entrance-hall','tv-room-photo-review','parents-bath-review','office-review','desk-review','living-review','child-review') or name=='front-entry-open') and shutil.which('ffmpeg'):
        cleanup='format=gbrp,nlmeans=s=5.8:p=3:r=7,format=yuv444p,unsharp=5:5:0.36,format=rgb24'
        if source.get('sceneMode')=='tv-room-photo-review':
            # Reduce path-tracing noise in the shadowed den without blurring
            # shelf edges, clockwork-sized controls and the book bindings.
            cleanup='format=gbrp,nlmeans=s=17:p=5:r=9,format=yuv444p,unsharp=5:5:0.34,format=rgb24'
        if source.get('sceneMode')=='parents-bath-review':
            # Preserve the sunburst weave, brush bristles and thin grout.
            cleanup='format=gbrp,nlmeans=s=8:p=5:r=9,format=yuv444p,unsharp=5:5:0.60,format=rgb24'
        if source.get('sceneMode') in ('child-review','desk-review','living-review','office-review'):
            cleanup='format=gbrp,nlmeans=s=14:p=5:r=9,format=yuv444p,unsharp=5:5:0.47,format=rgb24'
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-filter_threads','3','-i',str(png),
                        '-vf',cleanup,'-frames:v','1','-c:v','libwebp',
                        '-quality','94','-compression_level','6','-y',str(webp)],check=True)
    else:
        subprocess.run([python,'-c','from PIL import Image;import sys;Image.open(sys.argv[1]).save(sys.argv[2],"WEBP",quality=94,method=6)',str(png),str(webp)],check=True)
    item={'view':name,'path':str(webp),'seconds':round(time.time()-start,2),'bytes':webp.stat().st_size,'camera':v,
          'sceneMode':source.get('sceneMode','exterior'),'year':source.get('year',1987),'garageDoors':source.get('garageDoors'),'propertyColor':source.get('propertyColor'),'neighborhood':source.get('neighborhood'),'includeLabels':source.get('includeLabels',False),'televisionSlideshow':source.get('televisionSlideshow'),'sourceHashes':source['sourceHashes'],'assetHashes':source.get('assetHashes',{})}
    prior[name]=item;save_provenance()
    results.append(item);print('PREVIEW_READY '+json.dumps(item),flush=True)
print('PREVIEWS_COMPLETE '+json.dumps(results),flush=True)
