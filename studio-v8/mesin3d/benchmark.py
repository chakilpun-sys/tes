import argparse, json, time, sys
from pathlib import Path
import bpy
from mathutils import Vector

v = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
p = argparse.ArgumentParser()
p.add_argument("--frames", type=int, default=90)
p.add_argument("--width", type=int, default=360)
p.add_argument("--height", type=int, default=640)
p.add_argument("--fps", type=int, default=30)
p.add_argument("--samples", type=int, default=8)
p.add_argument("--out", default="/tmp/studio-v8-3d-benchmark")
a = p.parse_args(v)
out = Path(a.out); frames = out/"frames"; frames.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete(use_global=False)

def mat(name, color, metallic=0.0, rough=0.5):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1)
    m.use_nodes=True; bs=m.node_tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value=(*color,1)
    bs.inputs["Metallic"].default_value=metallic; bs.inputs["Roughness"].default_value=rough
    return m
blue=mat("Blue",(0.035,0.25,0.8),0.25,0.3); orange=mat("Orange",(0.95,0.22,0.035))
floor_mat=mat("Ground",(0.12,0.14,0.18))
bpy.ops.mesh.primitive_plane_add(size=200, location=(0,0,-1.25)); bpy.context.object.data.materials.append(floor_mat)
bpy.ops.mesh.primitive_cube_add(size=1.7, location=(0,0,0)); cube=bpy.context.object
cube.data.materials.append(blue); bevel=cube.modifiers.new("SoftEdges","BEVEL"); bevel.width=0.12; bevel.segments=2
cube.modifiers.new("WeightedNormals","WEIGHTED_NORMAL")
bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=0.65,location=(1.8,0,0))
sphere=bpy.context.object; sphere.data.materials.append(orange)
for f,x,z,r in [(1,-1.2,0,0),(max(2,a.frames//2),0,0.8,0.8),(a.frames,1.2,0,1.8)]:
    cube.location=(x,0,z); cube.rotation_euler[2]=r
    cube.keyframe_insert(data_path="location",frame=f); cube.keyframe_insert(data_path="rotation_euler",frame=f)
    sphere.location.x=1.8-x*0.45; sphere.keyframe_insert(data_path="location",frame=f)
bpy.ops.object.camera_add(location=(4.8,-8.5,4.3)); camera=bpy.context.object
camera.rotation_euler=(Vector((0,0,0))-camera.location).to_track_quat("-Z","Y").to_euler()
camera.data.type="ORTHO"; camera.data.ortho_scale=6.8
bpy.ops.object.light_add(type="AREA",location=(1,-4,6)); key=bpy.context.object
key.data.energy=850; key.data.shape="DISK"; key.data.size=5
bpy.ops.object.light_add(type="AREA",location=(-4,1,3)); bpy.context.object.data.energy=350
scene=bpy.context.scene; scene.camera=camera; scene.render.engine="CYCLES"; scene.cycles.device="CPU"
scene.cycles.samples=a.samples; scene.cycles.use_denoising=False
scene.render.threads_mode="FIXED"; scene.render.threads=2
scene.render.resolution_x=a.width; scene.render.resolution_y=a.height; scene.render.resolution_percentage=100
scene.render.fps=a.fps; scene.frame_start=1; scene.frame_end=a.frames
scene.render.image_settings.file_format="PNG"; scene.render.image_settings.color_mode="RGB"
scene.render.image_settings.color_depth="8"; scene.render.filepath=str(frames/"frame_")
scene.view_settings.view_transform="Standard"; scene.world.color=(0.025,0.025,0.025)
bpy.ops.wm.save_as_mainfile(filepath=str(out/"benchmark.blend"))
t=time.monotonic(); bpy.ops.render.render(animation=True); elapsed=time.monotonic()-t
result={"engine":"Blender Cycles CPU","blender_version":bpy.app.version_string,"frames":a.frames,
"fps":a.fps,"duration_seconds":round(a.frames/a.fps,3),"resolution":f"{a.width}x{a.height}",
"samples":a.samples,"threads":2,"render_seconds":round(elapsed,3),
"frames_per_second":round(a.frames/elapsed,4) if elapsed else None,
"estimated_100s_render_seconds":round(elapsed*(100*a.fps/a.frames),1) if a.frames else None,
"note":"Linear extrapolation from a simple procedural scene; not a production workload."}
(out/"blender-result.json").write_text(json.dumps(result,indent=2))
print("BENCHMARK_RESULT="+json.dumps(result))
