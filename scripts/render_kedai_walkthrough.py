"""
Blender 5.3 Cycles Architectural Walkthrough Generator — Marugame Udon V18 (Pass 2: Moody Cinematic Kyoto Machiya)
Builds a rich, atmospheric Japanese machiya udon/ramen restaurant and renders either:
  - preview mode: 5 PNG keyframes [1, 16, 26, 42, 64] for mandatory visual inspection
  - full mode:    64 WebP frames [1..64] at 1280x720 for <canvas> scroll-scrubbing

Uses Blender 5.3 API safely (no Nishita sky_type, no Action.fcurves,
use_persistent_data on scene.render, AgX tone mapping).
"""

import math
import os
import time
import bmesh
import bpy
from mathutils import Euler, Vector

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
MODE = os.environ.get("KEDAI_RENDER_MODE", "batch2").strip().lower()
TOTAL_FRAMES = 72
PREVIEW_FRAMES = [1, 16, 26, 42, 64]
SHARP_TEST_FRAMES = [1, 36]

RES_X = int(os.environ.get("KEDAI_RES_X", "1920"))
RES_Y = int(os.environ.get("KEDAI_RES_Y", "1080"))
SAMPLES_PREVIEW = int(os.environ.get("KEDAI_SAMPLES_PREVIEW", "40"))
SAMPLES_FULL = int(os.environ.get("KEDAI_SAMPLES_FULL", "40"))
WEBP_QUALITY = int(os.environ.get("KEDAI_WEBP_QUALITY", "85"))

SCRATCH_PREVIEW_DIR = os.environ.get(
    "KEDAI_PREVIEW_DIR",
    r"C:\Users\Davy\.gemini\antigravity\brain\33ec00aa-b471-49dd-8d1f-04dbf334c7b1\scratch\kedai_preview",
)
FULL_OUT_DIR = os.environ.get(
    "KEDAI_FULL_DIR",
    r"c:\Users\Davy\Documents\ramen\public\images\kedai-walkthrough",
)
BLEND_SAVE_PATH = os.environ.get(
    "KEDAI_BLEND_PATH",
    r"C:\Users\Davy\.gemini\antigravity\brain\33ec00aa-b471-49dd-8d1f-04dbf334c7b1\scratch\kedai_walkthrough.blend",
)


# ---------------------------------------------------------------------------
# Scene Reset & Collection Helpers
# ---------------------------------------------------------------------------
def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def get_or_create_collection(name, parent=None):
    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
        target = parent if parent else bpy.context.scene.collection
        target.children.link(col)
    return col


def link_obj(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


def set_smooth(obj, smooth=True):
    if obj.type != "MESH" or not obj.data.polygons:
        return
    vals = [smooth] * len(obj.data.polygons)
    obj.data.polygons.foreach_set("use_smooth", vals)
    obj.data.update()


def add_box(name, center, size, mat, col, rot=(0.0, 0.0, 0.0), bevel_width=0.0, bevel_segs=2):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel_width > 0.0:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=bevel_width,
            segments=bevel_segs,
            profile=0.5,
            affect="EDGES",
            clamp_overlap=True,
        )
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = center
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    if bevel_width > 0.0:
        set_smooth(obj, True)
    link_obj(obj, col)
    return obj


def add_cylinder(
    name,
    center,
    radius,
    depth,
    mat,
    col,
    verts=24,
    rot=(0.0, 0.0, 0.0),
    radius2=None,
    cap_ends=True,
):
    bm = bmesh.new()
    r2 = radius if radius2 is None else radius2
    bmesh.ops.create_cone(
        bm,
        cap_ends=cap_ends,
        cap_tris=False,
        segments=verts,
        radius1=radius,
        radius2=r2,
        depth=depth,
    )
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = center
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    set_smooth(obj, True)
    link_obj(obj, col)
    return obj


def add_3d_text(name, body, center, size, mat, col, rot=(math.pi * 0.5, 0.0, 0.0), extrude=0.008, align_x="CENTER"):
    """Creates crisp 3D extruded signage text using Blender built-in font."""
    curve = bpy.data.curves.new(name=name, type="FONT")
    curve.body = body
    curve.size = size
    curve.extrude = extrude
    curve.bevel_depth = 0.0015
    curve.align_x = align_x
    curve.align_y = "CENTER"
    # Try clean geometric serif/sans system font on Windows
    for fpath in (
        r"C:\Windows\Fonts\georgiab.ttf",
        r"C:\Windows\Fonts\timesbd.ttf",
        r"C:\Windows\Fonts\arialbd.ttf",
    ):
        if os.path.exists(fpath):
            try:
                curve.font = bpy.data.fonts.load(fpath)
                break
            except Exception:
                pass
    obj = bpy.data.objects.new(name, curve)
    obj.location = center
    obj.rotation_euler = rot
    if mat:
        obj.data.materials.append(mat)
    link_obj(obj, col)
    return obj


def set_input(node, name, value):
    if name in node.inputs:
        node.inputs[name].default_value = value


# ---------------------------------------------------------------------------
# Procedural PBR Material Library (Moody, Rich, Tactile!)
# ---------------------------------------------------------------------------
def build_materials():
    mats = {}

    def new_mat(name):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        out.location = (620, 0)
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        bsdf.location = (260, 0)
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
        return m, nt, bsdf, out

    def wood_material(
        name,
        col_a,
        col_b,
        scale=5.0,
        rough_min=0.30,
        rough_max=0.48,
        bump_str=0.07,
        coat=0.18,
        stretch_axis=(1.0, 12.0, 1.0),
    ):
        m, nt, bsdf, _ = new_mat(name)
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = stretch_axis
        nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])

        wave = nt.nodes.new("ShaderNodeTexWave")
        wave.wave_type = "BANDS"
        wave.bands_direction = "X"
        wave.inputs["Scale"].default_value = scale
        wave.inputs["Distortion"].default_value = 3.8
        wave.inputs["Detail"].default_value = 5.0
        wave.inputs["Detail Scale"].default_value = 1.8
        nt.links.new(mp.outputs["Vector"], wave.inputs["Vector"])

        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = scale * 4.2
        noise.inputs["Detail"].default_value = 6.0
        noise.inputs["Roughness"].default_value = 0.62
        nt.links.new(mp.outputs["Vector"], noise.inputs["Vector"])

        mix_fac = nt.nodes.new("ShaderNodeMath")
        mix_fac.operation = "MULTIPLY_ADD"
        mix_fac.inputs[1].default_value = 0.62
        nt.links.new(wave.outputs["Fac"], mix_fac.inputs[0])
        nt.links.new(noise.outputs["Fac"], mix_fac.inputs[2])

        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.25
        ramp.color_ramp.elements[0].color = col_a
        ramp.color_ramp.elements[1].position = 0.90
        ramp.color_ramp.elements[1].color = col_b
        nt.links.new(mix_fac.outputs["Value"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])

        rr = nt.nodes.new("ShaderNodeMapRange")
        rr.inputs["To Min"].default_value = rough_min
        rr.inputs["To Max"].default_value = rough_max
        nt.links.new(noise.outputs["Fac"], rr.inputs["Value"])
        nt.links.new(rr.outputs["Result"], bsdf.inputs["Roughness"])

        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = bump_str
        bump.inputs["Distance"].default_value = 0.008
        nt.links.new(wave.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

        set_input(bsdf, "Coat Weight", coat)
        set_input(bsdf, "Coat Roughness", 0.20)
        return m

    # Rich Warm Hinoki Cypress Counter (golden amber-honey, satin lacquer)
    mats["hinoki"] = wood_material(
        "Hinoki_Counter",
        (0.28, 0.145, 0.055, 1.0),
        (0.52, 0.31, 0.135, 1.0),
        scale=3.0,
        rough_min=0.20,
        rough_max=0.35,
        bump_str=0.045,
        coat=0.45,
        stretch_axis=(5.0, 0.8, 3.0),
    )

    # Warm Roasted Cedar Slats & Door Trim
    mats["cedar"] = wood_material(
        "Warm_Cedar",
        (0.11, 0.055, 0.025, 1.0),
        (0.24, 0.125, 0.055, 1.0),
        scale=4.2,
        rough_min=0.38,
        rough_max=0.58,
        bump_str=0.09,
        coat=0.14,
        stretch_axis=(2.0, 2.0, 6.0),
    )

    # Deep Charred Cedar (Yakisugi) Dark Architectural Frame & Beams
    mats["yakisugi"] = wood_material(
        "Yakisugi_Dark",
        (0.015, 0.011, 0.009, 1.0),
        (0.042, 0.030, 0.022, 1.0),
        scale=5.0,
        rough_min=0.48,
        rough_max=0.74,
        bump_str=0.14,
        coat=0.06,
        stretch_axis=(2.0, 2.0, 7.0),
    )

    # Warm Walnut / Aged Oak Stools
    mats["oak_stool"] = wood_material(
        "Oak_Stool",
        (0.16, 0.085, 0.038, 1.0),
        (0.32, 0.18, 0.082, 1.0),
        scale=4.0,
        rough_min=0.28,
        rough_max=0.44,
        bump_str=0.06,
        coat=0.28,
        stretch_axis=(3.5, 3.5, 3.5),
    )

    # Exterior Wet Dark Basalt/Slate Pavers (mirrors glowing lanterns & warm doorway!)
    m, nt, bsdf, _ = new_mat("Wet_Slate_Pavers")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    brick = nt.nodes.new("ShaderNodeTexBrick")
    brick.offset = 0.5
    brick.inputs["Scale"].default_value = 2.4
    brick.inputs["Mortar Size"].default_value = 0.022
    brick.inputs["Mortar Smooth"].default_value = 0.18
    brick.inputs["Color1"].default_value = (0.022, 0.024, 0.030, 1.0)
    brick.inputs["Color2"].default_value = (0.046, 0.044, 0.050, 1.0)
    brick.inputs["Mortar"].default_value = (0.009, 0.009, 0.011, 1.0)
    nt.links.new(tc.outputs["Object"], brick.inputs["Vector"])
    nt.links.new(brick.outputs["Color"], bsdf.inputs["Base Color"])

    puddle_noise = nt.nodes.new("ShaderNodeTexNoise")
    puddle_noise.inputs["Scale"].default_value = 0.85
    puddle_noise.inputs["Detail"].default_value = 5.0
    puddle_noise.inputs["Roughness"].default_value = 0.55
    nt.links.new(tc.outputs["Object"], puddle_noise.inputs["Vector"])

    rr = nt.nodes.new("ShaderNodeValToRGB")
    rr.color_ramp.elements[0].position = 0.34
    rr.color_ramp.elements[0].color = (0.05, 0.05, 0.05, 1.0)
    rr.color_ramp.elements[1].position = 0.66
    rr.color_ramp.elements[1].color = (0.46, 0.46, 0.46, 1.0)
    nt.links.new(puddle_noise.outputs["Fac"], rr.inputs["Fac"])
    nt.links.new(rr.outputs["Color"], bsdf.inputs["Roughness"])

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.22
    bump.inputs["Distance"].default_value = 0.012
    nt.links.new(brick.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    set_input(bsdf, "Coat Weight", 0.55)
    set_input(bsdf, "Coat Roughness", 0.10)
    mats["wet_slate"] = m

    # Interior Honed Dark Charcoal Stone/Terrazzo Floor (dramatic reflections!)
    m, nt, bsdf, _ = new_mat("Terrazzo_Floor")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    brick = nt.nodes.new("ShaderNodeTexBrick")
    brick.offset = 0.0
    brick.inputs["Scale"].default_value = 1.45
    brick.inputs["Mortar Size"].default_value = 0.012
    brick.inputs["Color1"].default_value = (0.055, 0.046, 0.038, 1.0)
    brick.inputs["Color2"].default_value = (0.072, 0.060, 0.048, 1.0)
    brick.inputs["Mortar"].default_value = (0.022, 0.019, 0.016, 1.0)
    nt.links.new(tc.outputs["Object"], brick.inputs["Vector"])

    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 16.0
    noise.inputs["Detail"].default_value = 4.0
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])

    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs[0].default_value = 0.15
    nt.links.new(brick.outputs["Color"], mix.inputs[6])
    nt.links.new(noise.outputs["Color"], mix.inputs[7])
    nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])

    rr = nt.nodes.new("ShaderNodeMapRange")
    rr.inputs["To Min"].default_value = 0.16
    rr.inputs["To Max"].default_value = 0.34
    nt.links.new(noise.outputs["Fac"], rr.inputs["Value"])
    nt.links.new(rr.outputs["Result"], bsdf.inputs["Roughness"])

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.07
    bump.inputs["Distance"].default_value = 0.005
    nt.links.new(brick.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    set_input(bsdf, "Coat Weight", 0.35)
    set_input(bsdf, "Coat Roughness", 0.16)
    mats["terrazzo"] = m

    # Moody Warm Earthy Shikkui Plaster Wall (rich umber-taupe, NOT bright cream!)
    m, nt, bsdf, _ = new_mat("Plaster_Warm")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 8.0
    noise.inputs["Detail"].default_value = 7.0
    noise.inputs["Roughness"].default_value = 0.68
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.28
    ramp.color_ramp.elements[0].color = (0.16, 0.125, 0.095, 1.0)
    ramp.color_ramp.elements[1].position = 0.80
    ramp.color_ramp.elements[1].color = (0.28, 0.22, 0.165, 1.0)
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    set_input(bsdf, "Roughness", 0.88)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.14
    bump.inputs["Distance"].default_value = 0.009
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    mats["plaster"] = m

    # Kitchen Glazed Ceramic Subway Tiles — mapped strictly on XZ plane (fixes vertical wall tiles!)
    m, nt, bsdf, _ = new_mat("Kitchen_Tiles_XZ")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    comb = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["X"], comb.inputs["X"])
    nt.links.new(sep.outputs["Z"], comb.inputs["Y"])

    brick = nt.nodes.new("ShaderNodeTexBrick")
    brick.offset = 0.5
    brick.inputs["Scale"].default_value = 2.8
    brick.inputs["Brick Width"].default_value = 0.62
    brick.inputs["Row Height"].default_value = 0.22
    brick.inputs["Mortar Size"].default_value = 0.020
    brick.inputs["Mortar Smooth"].default_value = 0.12
    brick.inputs["Color1"].default_value = (0.14, 0.12, 0.098, 1.0)
    brick.inputs["Color2"].default_value = (0.20, 0.17, 0.135, 1.0)
    brick.inputs["Mortar"].default_value = (0.045, 0.040, 0.035, 1.0)
    nt.links.new(comb.outputs["Vector"], brick.inputs["Vector"])
    nt.links.new(brick.outputs["Color"], bsdf.inputs["Base Color"])
    set_input(bsdf, "Roughness", 0.20)
    set_input(bsdf, "Coat Weight", 0.68)
    set_input(bsdf, "Coat Roughness", 0.09)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.22
    bump.inputs["Distance"].default_value = 0.008
    nt.links.new(brick.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    mats["tile_kitchen"] = m

    # Deep Rich Woven Cloth Noren — Indigo & Vermilion Crimson (zero washed-out grey!)
    def noren_mat(name, col_dark, col_light):
        m, nt, bsdf, _ = new_mat(name)
        tc = nt.nodes.new("ShaderNodeTexCoord")
        wave = nt.nodes.new("ShaderNodeTexWave")
        wave.inputs["Scale"].default_value = 48.0
        wave.inputs["Distortion"].default_value = 0.6
        nt.links.new(tc.outputs["Object"], wave.inputs["Vector"])
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = col_dark
        ramp.color_ramp.elements[1].color = col_light
        nt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
        set_input(bsdf, "Roughness", 0.94)
        set_input(bsdf, "Sheen Weight", 0.28)
        set_input(bsdf, "Sheen Roughness", 0.62)
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.11
        bump.inputs["Distance"].default_value = 0.003
        nt.links.new(wave.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
        return m

    mats["noren_indigo"] = noren_mat(
        "Noren_Indigo", (0.012, 0.028, 0.088, 1.0), (0.026, 0.056, 0.155, 1.0)
    )
    mats["noren_red"] = noren_mat(
        "Noren_Crimson", (0.19, 0.014, 0.020, 1.0), (0.38, 0.032, 0.042, 1.0)
    )

    # Ivory Crest / Washi Trim
    m, _, bsdf, _ = new_mat("Ivory_Crest")
    set_input(bsdf, "Base Color", (0.86, 0.78, 0.64, 1.0))
    set_input(bsdf, "Roughness", 0.78)
    mats["ivory"] = m

    # Dark Chalkboard Slate (for outdoor easel stand)
    m, _, bsdf, _ = new_mat("Chalkboard")
    set_input(bsdf, "Base Color", (0.022, 0.025, 0.028, 1.0))
    set_input(bsdf, "Roughness", 0.76)
    mats["chalkboard"] = m

    # Backlit Warm Shoji Paper Panels (amber honey, NOT blown white!)
    m, nt, bsdf, _ = new_mat("Shoji_Warm_Glow")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 9.0
    noise.inputs["Detail"].default_value = 5.0
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.25
    ramp.color_ramp.elements[0].color = (0.78, 0.48, 0.18, 1.0)
    ramp.color_ramp.elements[1].position = 0.85
    ramp.color_ramp.elements[1].color = (1.0, 0.72, 0.34, 1.0)
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Emission Color"])
    set_input(bsdf, "Emission Strength", 2.1)
    set_input(bsdf, "Roughness", 0.75)
    mats["shoji_glow"] = m

    # Exterior Chouchin Lantern Paper (warm orange-amber ribbed glow!)
    m, nt, bsdf, _ = new_mat("Lantern_Chouchin_Glow")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "Z"
    wave.inputs["Scale"].default_value = 11.5
    nt.links.new(tc.outputs["Object"], wave.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.10
    ramp.color_ramp.elements[0].color = (0.18, 0.06, 0.015, 1.0)
    ramp.color_ramp.elements[1].position = 0.28
    ramp.color_ramp.elements[1].color = (1.0, 0.56, 0.19, 1.0)
    nt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Emission Color"])
    set_input(bsdf, "Emission Strength", 5.8)
    set_input(bsdf, "Roughness", 0.65)
    mats["lantern_warm"] = m

    # Red Chouchin Accent Lantern
    m, nt, bsdf, _ = new_mat("Lantern_Red_Glow")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "Z"
    wave.inputs["Scale"].default_value = 10.0
    nt.links.new(tc.outputs["Object"], wave.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.10
    ramp.color_ramp.elements[0].color = (0.10, 0.01, 0.008, 1.0)
    ramp.color_ramp.elements[1].position = 0.28
    ramp.color_ramp.elements[1].color = (0.95, 0.14, 0.06, 1.0)
    nt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Emission Color"])
    set_input(bsdf, "Emission Strength", 5.2)
    set_input(bsdf, "Roughness", 0.62)
    mats["lantern_red"] = m

    # Pendant Lamp Warm Bulb Glow
    m, _, bsdf, _ = new_mat("Bulb_Glow")
    set_input(bsdf, "Base Color", (1.0, 0.80, 0.45, 1.0))
    set_input(bsdf, "Emission Color", (1.0, 0.66, 0.26, 1.0))
    set_input(bsdf, "Emission Strength", 18.0)
    mats["bulb"] = m

    # LED Strip Warm Amber (subtle architectural accent)
    m, _, bsdf, _ = new_mat("LED_Amber")
    set_input(bsdf, "Base Color", (1.0, 0.62, 0.22, 1.0))
    set_input(bsdf, "Emission Color", (1.0, 0.56, 0.18, 1.0))
    set_input(bsdf, "Emission Strength", 6.5)
    mats["led_amber"] = m

    # Hammered Warm Copper (noodle boiler & range accents)
    m, nt, bsdf, _ = new_mat("Hammered_Copper")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 34.0
    noise.inputs["Detail"].default_value = 3.0
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    set_input(bsdf, "Base Color", (0.72, 0.36, 0.19, 1.0))
    set_input(bsdf, "Metallic", 0.96)
    set_input(bsdf, "Roughness", 0.24)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.06
    bump.inputs["Distance"].default_value = 0.004
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    mats["copper"] = m

    # Aged Brass
    m, _, bsdf, _ = new_mat("Warm_Brass")
    set_input(bsdf, "Base Color", (0.72, 0.50, 0.21, 1.0))
    set_input(bsdf, "Metallic", 0.96)
    set_input(bsdf, "Roughness", 0.28)
    mats["brass"] = m

    # Brushed Stainless Steel (kitchen hood / prep)
    m, _, bsdf, _ = new_mat("Stainless_Brushed")
    set_input(bsdf, "Base Color", (0.48, 0.47, 0.45, 1.0))
    set_input(bsdf, "Metallic", 0.96)
    set_input(bsdf, "Roughness", 0.30)
    mats["steel"] = m

    # Matte Black Iron
    m, _, bsdf, _ = new_mat("Black_Iron")
    set_input(bsdf, "Base Color", (0.03, 0.03, 0.035, 1.0))
    set_input(bsdf, "Metallic", 0.85)
    set_input(bsdf, "Roughness", 0.42)
    mats["iron"] = m

    # Simmering Dark Broth Water inside Noodle Boiler
    m, nt, bsdf, _ = new_mat("Boiling_Water")
    set_input(bsdf, "Base Color", (0.06, 0.045, 0.03, 1.0))
    set_input(bsdf, "Roughness", 0.08)
    set_input(bsdf, "Coat Weight", 0.9)
    mats["water"] = m

    # Amber Glass Bottles (soy sauce / sake / mirin)
    m, _, bsdf, _ = new_mat("Amber_Glass")
    set_input(bsdf, "Base Color", (0.48, 0.20, 0.04, 1.0))
    set_input(bsdf, "Roughness", 0.08)
    set_input(bsdf, "Transmission Weight", 0.72)
    set_input(bsdf, "IOR", 1.52)
    mats["amber_glass"] = m

    # Ceramic Bowl White Glaze & Cobalt Indigo
    m, _, bsdf, _ = new_mat("Ceramic_White")
    set_input(bsdf, "Base Color", (0.86, 0.82, 0.75, 1.0))
    set_input(bsdf, "Roughness", 0.14)
    set_input(bsdf, "Coat Weight", 0.78)
    set_input(bsdf, "Coat Roughness", 0.08)
    mats["ceramic_white"] = m

    m, _, bsdf, _ = new_mat("Ceramic_Indigo")
    set_input(bsdf, "Base Color", (0.06, 0.13, 0.30, 1.0))
    set_input(bsdf, "Roughness", 0.18)
    set_input(bsdf, "Coat Weight", 0.72)
    mats["ceramic_indigo"] = m

    # Dark Ceramic Pendant Shade
    m, _, bsdf, _ = new_mat("Ceramic_Charcoal")
    set_input(bsdf, "Base Color", (0.055, 0.05, 0.046, 1.0))
    set_input(bsdf, "Roughness", 0.30)
    set_input(bsdf, "Coat Weight", 0.35)
    mats["pendant_dark"] = m

    # Roof Dark Ceramic Kawara Tiles (clean vertical ribs along Y!)
    m, nt, bsdf, _ = new_mat("Roof_Tile")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "X"
    wave.inputs["Scale"].default_value = 3.6
    wave.inputs["Distortion"].default_value = 0.0
    nt.links.new(tc.outputs["Object"], wave.inputs["Vector"])
    set_input(bsdf, "Base Color", (0.028, 0.032, 0.042, 1.0))
    set_input(bsdf, "Roughness", 0.36)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.65
    bump.inputs["Distance"].default_value = 0.04
    nt.links.new(wave.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    mats["roof"] = m

    # Bamboo Strainer (Tebo)
    mats["bamboo"] = wood_material(
        "Bamboo",
        (0.45, 0.31, 0.14, 1.0),
        (0.68, 0.50, 0.25, 1.0),
        scale=8.0,
        rough_min=0.40,
        rough_max=0.58,
        bump_str=0.08,
        coat=0.08,
    )

    # Kakejiku Art Canvas (rich warm parchment & cobalt indigo wave stripes mapped on YZ!)
    m, nt, bsdf, _ = new_mat("Scroll_Art")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    comb = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Y"], comb.inputs["X"])
    nt.links.new(sep.outputs["Z"], comb.inputs["Y"])
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "RINGS"
    wave.rings_direction = "SPHERICAL"
    wave.inputs["Scale"].default_value = 3.2
    wave.inputs["Distortion"].default_value = 1.8
    nt.links.new(comb.outputs["Vector"], wave.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.35
    ramp.color_ramp.elements[0].color = (0.05, 0.11, 0.24, 1.0)
    ramp.color_ramp.elements[1].position = 0.60
    ramp.color_ramp.elements[1].color = (0.80, 0.70, 0.54, 1.0)
    nt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    set_input(bsdf, "Roughness", 0.85)
    mats["scroll_art"] = m

    # Soft Layered Kitchen Steam Wisps (warm golden backlit steam!)
    m = bpy.data.materials.new("Kitchen_Steam_Wisp")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    mix = nt.nodes.new("ShaderNodeMixShader")
    transp = nt.nodes.new("ShaderNodeBsdfTransparent")
    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs["Color"].default_value = (1.0, 0.84, 0.62, 1.0)
    emit.inputs["Strength"].default_value = 1.9

    tc = nt.nodes.new("ShaderNodeTexCoord")
    grad = nt.nodes.new("ShaderNodeTexGradient")
    grad.gradient_type = "QUADRATIC_SPHERE"
    mp_g = nt.nodes.new("ShaderNodeMapping")
    mp_g.inputs["Location"].default_value = (-1.0, -1.0, 0.0)
    mp_g.inputs["Scale"].default_value = (2.0, 2.0, 2.0)
    nt.links.new(tc.outputs["UV"], mp_g.inputs["Vector"])
    nt.links.new(mp_g.outputs["Vector"], grad.inputs["Vector"])

    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 3.4
    noise.inputs["Detail"].default_value = 4.0
    noise.inputs["Distortion"].default_value = 1.2
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])

    mult = nt.nodes.new("ShaderNodeMath")
    mult.operation = "MULTIPLY"
    nt.links.new(grad.outputs["Fac"], mult.inputs[0])
    nt.links.new(noise.outputs["Fac"], mult.inputs[1])

    scale_op = nt.nodes.new("ShaderNodeMath")
    scale_op.operation = "MULTIPLY"
    scale_op.inputs[1].default_value = 0.24
    nt.links.new(mult.outputs["Value"], scale_op.inputs[0])

    nt.links.new(scale_op.outputs["Value"], mix.inputs["Fac"])
    nt.links.new(transp.outputs["BSDF"], mix.inputs[1])
    nt.links.new(emit.outputs["Emission"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    mats["steam"] = m

    # Dark Signboard Wood & Vermilion Lacquer Accent
    mats["sign_dark"] = wood_material(
        "Sign_Dark",
        (0.032, 0.022, 0.016, 1.0),
        (0.068, 0.046, 0.030, 1.0),
        scale=6.0,
        rough_min=0.32,
        rough_max=0.46,
        bump_str=0.05,
        coat=0.32,
    )

    m, _, bsdf, _ = new_mat("Vermilion_Accent")
    set_input(bsdf, "Base Color", (0.52, 0.052, 0.060, 1.0))
    set_input(bsdf, "Roughness", 0.30)
    set_input(bsdf, "Coat Weight", 0.42)
    mats["vermilion"] = m

    # Subtle Warm Gold Lettering Material
    m, _, bsdf, _ = new_mat("Gold_Text")
    set_input(bsdf, "Base Color", (0.94, 0.78, 0.44, 1.0))
    set_input(bsdf, "Metallic", 0.72)
    set_input(bsdf, "Roughness", 0.28)
    set_input(bsdf, "Emission Color", (0.96, 0.76, 0.38, 1.0))
    set_input(bsdf, "Emission Strength", 0.25)
    mats["gold_text"] = m

    return mats


# ---------------------------------------------------------------------------
# Architectural Geometry Builders
# ---------------------------------------------------------------------------
def create_lantern(name, pos, radius, height, mat_paper, mat_cap, mat_iron, col, cord_top_z=None):
    x, y, z = pos
    bm = bmesh.new()
    rings = 14
    segs = 20
    ring_verts = []
    for i in range(rings + 1):
        t = i / rings
        ang_lat = (t - 0.5) * math.pi * 0.92
        r = radius * (0.68 + 0.32 * math.cos(ang_lat))
        r *= 1.0 + 0.035 * math.sin(t * math.pi * 10.0)
        zz = (t - 0.5) * height
        row = []
        for s in range(segs):
            th = (s / segs) * math.tau
            row.append(bm.verts.new((math.cos(th) * r, math.sin(th) * r, zz)))
        ring_verts.append(row)
    for i in range(rings):
        for s in range(segs):
            sn = (s + 1) % segs
            bm.faces.new(
                (ring_verts[i][s], ring_verts[i][sn], ring_verts[i + 1][sn], ring_verts[i + 1][s])
            )
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    body = bpy.data.objects.new(name, mesh)
    body.location = (x, y, z)
    body.data.materials.append(mat_paper)
    set_smooth(body, True)
    link_obj(body, col)

    add_cylinder(
        f"{name}_top_cap", (x, y, z + height * 0.52), radius * 0.54, 0.045, mat_cap, col, verts=20
    )
    add_cylinder(
        f"{name}_bot_cap", (x, y, z - height * 0.52), radius * 0.50, 0.045, mat_cap, col, verts=20
    )
    if cord_top_z is not None and cord_top_z > z + height * 0.52:
        cord_len = cord_top_z - (z + height * 0.52)
        add_cylinder(
            f"{name}_cord",
            (x, y, z + height * 0.52 + cord_len * 0.5),
            0.008,
            cord_len,
            mat_iron,
            col,
            verts=8,
        )
    return body


def noren_fold_y(ux, vz, phase):
    fold = 0.022 * math.sin(ux * math.pi * 2.5 + phase) * (0.15 + 0.85 * vz)
    sway = -0.025 * (vz ** 1.6)
    return fold + sway


def create_noren_panel(name, pivot_pos, width, height, mat_cloth, mat_crest, col, phase=0.0):
    """Subdivided 3D cloth noren panel with exact surface-conforming circular crest ring (zero clipping!)."""
    bm = bmesh.new()
    nx, nz = 14, 18
    verts_grid = []
    for iz in range(nz + 1):
        vz = iz / nz
        z = -vz * height
        row = []
        for ix in range(nx + 1):
            ux = ix / nx
            x = (ux - 0.5) * width
            y = noren_fold_y(ux, vz, phase)
            row.append(bm.verts.new((x, y, z)))
        verts_grid.append(row)
    for iz in range(nz):
        for ix in range(nx):
            bm.faces.new(
                (
                    verts_grid[iz][ix],
                    verts_grid[iz][ix + 1],
                    verts_grid[iz + 1][ix + 1],
                    verts_grid[iz + 1][ix],
                )
            )
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = pivot_pos
    obj.data.materials.append(mat_cloth)
    set_smooth(obj, True)
    solid = obj.modifiers.new("Solidify", type="SOLIDIFY")
    solid.thickness = 0.009
    solid.offset = 0.0
    link_obj(obj, col)

    # Surface-conforming ivory crest ring (strictly proud of front cloth face by 8mm!)
    ring_bm = bmesh.new()
    segs = 36
    r_out = min(width, height) * 0.245
    r_in = r_out * 0.80
    cz = -height * 0.50
    ring_f = []
    for s in range(segs):
        a = (s / segs) * math.tau
        ox, oz = math.cos(a) * r_out, cz + math.sin(a) * r_out
        ix_, iz_ = math.cos(a) * r_in, cz + math.sin(a) * r_in
        oy = noren_fold_y(ox / width + 0.5, -oz / height, phase) - 0.011
        iy_ = noren_fold_y(ix_ / width + 0.5, -iz_ / height, phase) - 0.011
        ring_f.append((ring_bm.verts.new((ox, oy, oz)), ring_bm.verts.new((ix_, iy_, iz_))))
    for s in range(segs):
        sn = (s + 1) % segs
        ring_bm.faces.new((ring_f[s][0], ring_f[sn][0], ring_f[sn][1], ring_f[s][1]))
    r_mesh = bpy.data.meshes.new(f"{name}_crest")
    ring_bm.to_mesh(r_mesh)
    ring_bm.free()
    crest = bpy.data.objects.new(f"{name}_crest", r_mesh)
    crest.parent = obj
    crest.data.materials.append(mat_crest)
    link_obj(crest, col)

    # Small bottom hem horizontal accent stripe (surface-conforming!)
    hb_bm = bmesh.new()
    hb_z0, hb_z1 = -height * 0.90, -height * 0.925
    hb_pts = []
    for k in range(13):
        ux = k / 12
        hx = (ux - 0.5) * width * 0.84
        hy0 = noren_fold_y(hx / width + 0.5, -hb_z0 / height, phase) - 0.010
        hy1 = noren_fold_y(hx / width + 0.5, -hb_z1 / height, phase) - 0.010
        hb_pts.append((hb_bm.verts.new((hx, hy0, hb_z0)), hb_bm.verts.new((hx, hy1, hb_z1))))
    for k in range(12):
        hb_bm.faces.new((hb_pts[k][0], hb_pts[k + 1][0], hb_pts[k + 1][1], hb_pts[k][1]))
    hb_mesh = bpy.data.meshes.new(f"{name}_hem")
    hb_bm.to_mesh(hb_mesh)
    hb_bm.free()
    hem = bpy.data.objects.new(f"{name}_hem", hb_mesh)
    hem.parent = obj
    hem.data.materials.append(mat_crest)
    link_obj(hem, col)

    return obj


def create_stool(name, x, y, mats, col):
    seat_h = 0.61
    add_cylinder(
        f"{name}_seat", (x, y, seat_h), 0.175, 0.044, mats["oak_stool"], col, verts=24
    )
    leg_len = 0.61
    for i in range(4):
        ang = (i / 4) * math.tau + math.pi * 0.25
        lx = x + math.cos(ang) * 0.115
        ly = y + math.sin(ang) * 0.115
        rx = -math.sin(ang) * 0.12
        ry = math.cos(ang) * 0.12
        add_cylinder(
            f"{name}_leg_{i}",
            (lx, ly, leg_len * 0.48),
            0.018,
            leg_len,
            mats["oak_stool"],
            col,
            verts=10,
            rot=(rx, ry, 0.0),
        )
    bm = bmesh.new()
    segs = 20
    r_ring = 0.145
    r_tube = 0.009
    for s in range(segs):
        a = (s / segs) * math.tau
        ca, sa = math.cos(a), math.sin(a)
        for t in range(8):
            b = (t / 8) * math.tau
            cb, sb = math.cos(b), math.sin(b)
            rr = r_ring + cb * r_tube
            bm.verts.new((ca * rr, sa * rr, sb * r_tube))
    bm.verts.ensure_lookup_table()
    for s in range(segs):
        sn = (s + 1) % segs
        for t in range(8):
            tn = (t + 1) % 8
            bm.faces.new(
                (bm.verts[s * 8 + t], bm.verts[sn * 8 + t], bm.verts[sn * 8 + tn], bm.verts[s * 8 + tn])
            )
    rm = bpy.data.meshes.new(f"{name}_ring")
    bm.to_mesh(rm)
    bm.free()
    ring_obj = bpy.data.objects.new(f"{name}_ring", rm)
    ring_obj.location = (x, y, 0.21)
    ring_obj.data.materials.append(mats["iron"])
    set_smooth(ring_obj, True)
    link_obj(ring_obj, col)


def create_pendant_lamp(name, x, y, shade_z, ceil_z, mats, col):
    cord_len = max(0.2, ceil_z - shade_z)
    add_cylinder(
        f"{name}_cord", (x, y, shade_z + cord_len * 0.5), 0.006, cord_len, mats["iron"], col, verts=8
    )
    add_cylinder(
        f"{name}_shade",
        (x, y, shade_z),
        0.165,
        0.13,
        mats["pendant_dark"],
        col,
        verts=28,
        radius2=0.055,
        cap_ends=False,
    )
    solid = bpy.data.objects[f"{name}_shade"].modifiers.new("Solidify", "SOLIDIFY")
    solid.thickness = 0.008
    add_cylinder(
        f"{name}_collar", (x, y, shade_z + 0.075), 0.042, 0.04, mats["brass"], col, verts=16
    )
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=10, radius=0.042)
    bm_m = bpy.data.meshes.new(f"{name}_bulb")
    bm.to_mesh(bm_m)
    bm.free()
    bulb = bpy.data.objects.new(f"{name}_bulb", bm_m)
    bulb.location = (x, y, shade_z - 0.035)
    bulb.data.materials.append(mats["bulb"])
    set_smooth(bulb, True)
    link_obj(bulb, col)


def create_ceramic_bowl_stack(name, x, y, base_z, count, mats, col, radius=0.095):
    for i in range(count):
        zz = base_z + i * 0.042
        add_cylinder(
            f"{name}_{i}",
            (x, y, zz + 0.03),
            radius * 0.52,
            0.068,
            mats["ceramic_white"] if i % 2 == 0 else mats["ceramic_indigo"],
            col,
            verts=20,
            radius2=radius,
            cap_ends=True,
        )


def create_noodle_boiler_pot(name, x, y, base_z, radius, mats, col):
    """Open hammered copper boiler pot with dark simmering water + bamboo tebo strainer basket!"""
    # Outer copper cylindrical shell (hollow look via rim + recessed dark water disc!)
    add_cylinder(
        f"{name}_shell", (x, y, base_z + 0.12), radius, 0.24, mats["copper"], col, verts=32, cap_ends=False
    )
    solid = bpy.data.objects[f"{name}_shell"].modifiers.new("Solidify", "SOLIDIFY")
    solid.thickness = 0.022
    # Brass rim collar ring
    add_cylinder(
        f"{name}_rim", (x, y, base_z + 0.24), radius + 0.015, 0.026, mats["brass"], col, verts=32, cap_ends=False
    )
    solid_r = bpy.data.objects[f"{name}_rim"].modifiers.new("Solidify", "SOLIDIFY")
    solid_r.thickness = 0.028
    # Dark steaming simmering broth/water surface inside
    add_cylinder(
        f"{name}_water", (x, y, base_z + 0.19), radius - 0.02, 0.01, mats["water"], col, verts=28
    )
    # Bamboo strainer basket (tebo) resting angled out of the boiler!
    add_cylinder(
        f"{name}_tebo_cup",
        (x - radius * 0.28, y - 0.02, base_z + 0.21),
        0.072,
        0.16,
        mats["steel"],
        col,
        verts=16,
        rot=(math.radians(16), math.radians(-18), 0.0),
    )
    add_cylinder(
        f"{name}_tebo_handle",
        (x - radius * 0.65, y - 0.10, base_z + 0.42),
        0.016,
        0.38,
        mats["bamboo"],
        col,
        verts=10,
        rot=(math.radians(22), math.radians(-30), 0.0),
    )


def create_shoji_panel(name, x, y, z_bot, width, height, mats, col, along_y=True):
    thickness = 0.035
    if along_y:
        add_box(f"{name}_paper", (x, y, z_bot + height * 0.5), (0.014, width, height), mats["shoji_glow"], col)
        add_box(f"{name}_top", (x, y, z_bot + height), (thickness, width + 0.06, 0.055), mats["cedar"], col)
        add_box(f"{name}_bot", (x, y, z_bot), (thickness, width + 0.06, 0.065), mats["cedar"], col)
        cols = 4
        for i in range(cols + 1):
            yy = y - width * 0.5 + (i / cols) * width
            w_m = 0.045 if i in (0, cols) else 0.022
            add_box(f"{name}_v_{i}", (x + 0.01, yy, z_bot + height * 0.5), (thickness, w_m, height), mats["cedar"], col)
        rows = 6
        for r in range(1, rows):
            zz = z_bot + (r / rows) * height
            add_box(f"{name}_h_{r}", (x + 0.01, y, zz), (thickness, width, 0.018), mats["cedar"], col)
    else:
        add_box(f"{name}_paper", (x, y, z_bot + height * 0.5), (width, 0.014, height), mats["shoji_glow"], col)
        add_box(f"{name}_top", (x, y, z_bot + height), (width + 0.06, thickness, 0.055), mats["cedar"], col)
        add_box(f"{name}_bot", (x, y, z_bot), (width + 0.06, thickness, 0.065), mats["cedar"], col)
        cols = 3
        for i in range(cols + 1):
            xx = x - width * 0.5 + (i / cols) * width
            w_m = 0.045 if i in (0, cols) else 0.022
            add_box(f"{name}_v_{i}", (xx, y - 0.01, z_bot + height * 0.5), (w_m, thickness, height), mats["cedar"], col)
        rows = 5
        for r in range(1, rows):
            zz = z_bot + (r / rows) * height
            add_box(f"{name}_h_{r}", (x, y - 0.01, zz), (width, thickness, 0.018), mats["cedar"], col)


def create_steam_quad(name, pos, size_xy, mat_steam, col, rot_z=0.0):
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    w, h = size_xy
    v0 = bm.verts.new((-w * 0.5, 0.0, 0.0))
    v1 = bm.verts.new((w * 0.5, 0.0, 0.0))
    v2 = bm.verts.new((w * 0.5, 0.0, h))
    v3 = bm.verts.new((-w * 0.5, 0.0, h))
    f = bm.faces.new((v0, v1, v2, v3))
    uvs = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]
    for loop, uv in zip(f.loops, uvs):
        loop[uv_layer].uv = uv
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = pos
    obj.rotation_euler = (0.0, 0.0, rot_z)
    obj.data.materials.append(mat_steam)
    obj.visible_shadow = False
    link_obj(obj, col)
    return obj


# ---------------------------------------------------------------------------
# Full Scene Assembly
# ---------------------------------------------------------------------------
def build_restaurant():
    reset_scene()
    mats = build_materials()

    c_ext = get_or_create_collection("01_Exterior")
    c_int = get_or_create_collection("02_Interior")
    c_furn = get_or_create_collection("03_Furniture")
    c_kit = get_or_create_collection("04_Kitchen")
    c_light = get_or_create_collection("05_Lights")
    c_noren = get_or_create_collection("06_Noren_Animated")

    # ------------------------------------------------------------------
    # ZONE 1: Exterior Street & Machiya Facade (Y = -9.5 -> -1.2)
    # ------------------------------------------------------------------
    add_box("Street_Ground", (0.0, -5.6, -0.04), (16.0, 9.2, 0.08), mats["wet_slate"], c_ext)
    add_box("Entry_Step_1", (0.0, -1.68, 0.03), (3.4, 0.85, 0.06), mats["wet_slate"], c_ext, bevel_width=0.01)
    add_box("Entry_Step_2", (0.0, -1.26, 0.06), (2.4, 0.42, 0.06), mats["terrazzo"], c_ext, bevel_width=0.008)

    add_box("Facade_Wall_L", (-3.1, -1.2, 2.3), (3.85, 0.24, 4.6), mats["yakisugi"], c_ext)
    add_box("Facade_Wall_R", (3.1, -1.2, 2.3), (3.85, 0.24, 4.6), mats["yakisugi"], c_ext)
    add_box("Facade_Header", (0.0, -1.2, 3.55), (2.48, 0.24, 2.18), mats["yakisugi"], c_ext)

    create_shoji_panel("Facade_Shoji_L", -2.28, -1.32, 0.92, 1.38, 1.48, mats, c_ext, along_y=False)
    create_shoji_panel("Facade_Shoji_R", 2.28, -1.32, 0.92, 1.38, 1.48, mats, c_ext, along_y=False)

    for side in (-1, 1):
        for i in range(14):
            sx = side * (1.34 + i * 0.22)
            add_box(f"Koushi_Ext_{side}_{i}", (sx, -1.35, 1.68), (0.045, 0.06, 3.36), mats["cedar"], c_ext)

    add_box("Alley_Wall_L", (-4.8, -5.2, 1.9), (0.24, 8.2, 3.8), mats["yakisugi"], c_ext)
    add_box("Alley_Wall_R", (4.8, -5.2, 1.9), (0.24, 8.2, 3.8), mats["yakisugi"], c_ext)

    # Doorway timber frame
    add_box("Door_Post_L", (-1.18, -1.22, 1.24), (0.15, 0.28, 2.48), mats["cedar"], c_ext, bevel_width=0.01)
    add_box("Door_Post_R", (1.18, -1.22, 1.24), (0.15, 0.28, 2.48), mats["cedar"], c_ext, bevel_width=0.01)
    add_box("Door_Lintel", (0.0, -1.22, 2.50), (2.64, 0.30, 0.15), mats["cedar"], c_ext, bevel_width=0.01)

    # Sloped kawara-tiled eaves (hisashi) with crisp rafters
    add_box(
        "Hisashi_Roof",
        (0.0, -1.96, 3.00),
        (10.0, 2.05, 0.12),
        mats["roof"],
        c_ext,
        rot=(math.radians(15), 0.0, 0.0),
    )
    add_box("Hisashi_Fascia", (0.0, -2.92, 2.68), (10.0, 0.09, 0.16), mats["yakisugi"], c_ext)
    for i in range(-10, 11):
        add_box(
            f"Rafter_Ext_{i}",
            (i * 0.44, -1.96, 2.88),
            (0.055, 1.95, 0.075),
            mats["cedar"],
            c_ext,
            rot=(math.radians(15), 0.0, 0.0),
        )

    # Crisp Signboard mounted cleanly above the eaves with breathing room inside hero shot!
    add_box("Shop_Sign_Board", (0.0, -2.18, 3.28), (2.72, 0.10, 0.56), mats["sign_dark"], c_ext, bevel_width=0.015)
    add_box("Shop_Sign_Frame_Top", (0.0, -2.23, 3.53), (2.68, 0.04, 0.042), mats["vermilion"], c_ext)
    add_box("Shop_Sign_Frame_Bot", (0.0, -2.23, 3.03), (2.68, 0.04, 0.042), mats["vermilion"], c_ext)
    add_3d_text("Shop_Sign_Text", "MARUGAME UDON", (0.0, -2.25, 3.28), 0.22, mats["gold_text"], c_ext, extrude=0.012)

    # Glowing ribbed Chouchin lanterns flanking the doorway
    create_lantern("Chouchin_L_Outer", (-1.52, -1.82, 2.02), 0.19, 0.56, mats["lantern_warm"], mats["yakisugi"], mats["iron"], c_ext, cord_top_z=2.84)
    create_lantern("Chouchin_R_Outer", (1.52, -1.82, 2.02), 0.19, 0.56, mats["lantern_warm"], mats["yakisugi"], mats["iron"], c_ext, cord_top_z=2.84)
    create_lantern("Chouchin_L_Red", (-3.15, -1.88, 2.02), 0.16, 0.46, mats["lantern_red"], mats["yakisugi"], mats["iron"], c_ext, cord_top_z=2.84)
    create_lantern("Chouchin_R_Red", (3.15, -1.88, 2.02), 0.16, 0.46, mats["lantern_red"], mats["yakisugi"], mats["iron"], c_ext, cord_top_z=2.84)

    # Chalkboard menu easel stand outside left with real readable 3D lettering & vermilion seal!
    easel_rot = (math.radians(-10), 0.0, math.radians(18))
    add_box("Easel_Board", (-2.12, -2.55, 0.64), (0.54, 0.055, 0.88), mats["cedar"], c_ext, rot=easel_rot, bevel_width=0.008)
    add_box("Easel_Slate", (-2.11, -2.58, 0.66), (0.44, 0.02, 0.72), mats["chalkboard"], c_ext, rot=easel_rot)
    add_3d_text("Easel_Txt_1", "SANUKI", (-2.10, -2.605, 0.86), 0.068, mats["gold_text"], c_ext, rot=(math.radians(80), 0.0, math.radians(18)), extrude=0.004)
    add_3d_text("Easel_Txt_2", "UDON", (-2.10, -2.62, 0.76), 0.088, mats["ivory"], c_ext, rot=(math.radians(80), 0.0, math.radians(18)), extrude=0.004)
    add_3d_text("Easel_Txt_3", "OPEN", (-2.10, -2.645, 0.56), 0.058, mats["ivory"], c_ext, rot=(math.radians(80), 0.0, math.radians(18)), extrude=0.003)
    add_box("Easel_Seal", (-2.09, -2.655, 0.43), (0.09, 0.015, 0.09), mats["vermilion"], c_ext, rot=easel_rot)

    # 3D Animated Cloth Japanese Noren Curtains across doorway (deep indigo + crimson, crisp crest rings!)
    add_cylinder("Noren_Rod", (0.0, -1.38, 2.40), 0.022, 2.52, mats["oak_stool"], c_noren, verts=16, rot=(0.0, math.pi * 0.5, 0.0))
    noren_panels = []
    panel_specs = [
        ("Noren_0", -0.84, mats["noren_indigo"], 0.0, -1),
        ("Noren_1", -0.28, mats["noren_red"], 1.3, -1),
        ("Noren_2", 0.28, mats["noren_red"], 2.4, 1),
        ("Noren_3", 0.84, mats["noren_indigo"], 3.7, 1),
    ]
    for nm, px, pmat, ph, side in panel_specs:
        panel = create_noren_panel(nm, (px, -1.38, 2.38), 0.51, 0.72, pmat, mats["ivory"], c_noren, phase=ph)
        noren_panels.append((panel, px, side))

    # ------------------------------------------------------------------
    # ZONE 2: Interior Dining Hall & Hinoki Counter (Y = -1.2 -> +9.6)
    # ------------------------------------------------------------------
    add_box("Interior_Floor", (0.0, 4.3, 0.0), (7.6, 11.4, 0.08), mats["terrazzo"], c_int)
    add_box("Interior_Ceiling", (0.0, 4.3, 3.68), (7.6, 11.4, 0.14), mats["yakisugi"], c_int)

    for i in range(9):
        by = -0.2 + i * 1.18
        add_box(f"Ceiling_Beam_{i}", (0.0, by, 3.38), (7.2, 0.18, 0.34), mats["yakisugi"], c_int)

    # Left wall: warm dark plaster + cedar wainscot + glowing honey Shoji panels
    add_box("Int_Wall_L", (-3.15, 4.3, 1.84), (0.24, 11.4, 3.75), mats["plaster"], c_int)
    add_box("Int_Wainscot_L", (-2.99, 4.3, 0.42), (0.06, 11.2, 0.84), mats["cedar"], c_int)
    for i in range(4):
        sy = 0.6 + i * 2.05
        create_shoji_panel(f"Int_Shoji_L_{i}", -2.96, sy, 0.88, 1.56, 1.88, mats, c_int, along_y=True)
        add_box(f"Int_Col_L_{i}", (-2.95, sy - 1.02, 1.84), (0.14, 0.14, 3.7), mats["yakisugi"], c_int)

    # Right wall: dark plaster + cedar wainscot + vertical timber battens + framed Japanese wave scrolls!
    add_box("Int_Wall_R", (3.35, 4.3, 1.84), (0.24, 11.4, 3.75), mats["plaster"], c_int)
    add_box("Int_Wainscot_R", (3.19, 4.3, 0.48), (0.06, 11.2, 0.96), mats["cedar"], c_int)
    add_box("Int_Rail_R", (3.17, 4.3, 0.97), (0.08, 11.2, 0.05), mats["yakisugi"], c_int)
    for k in range(3):
        ky = 1.9 + k * 2.35
        add_box(f"Scroll_Frame_{k}", (3.18, ky, 1.92), (0.04, 0.72, 1.18), mats["yakisugi"], c_int)
        add_box(f"Scroll_Art_{k}", (3.16, ky, 1.92), (0.02, 0.60, 0.98), mats["scroll_art"], c_int)
        add_cylinder(f"Scroll_Rod_T_{k}", (3.15, ky, 2.46), 0.015, 0.78, mats["oak_stool"], c_int, rot=(math.pi * 0.5, 0.0, 0.0))
        add_cylinder(f"Scroll_Rod_B_{k}", (3.15, ky, 1.38), 0.018, 0.78, mats["oak_stool"], c_int, rot=(math.pi * 0.5, 0.0, 0.0))

    # Back tiled wall (proper XZ ceramic subway tile!)
    add_box("Int_Wall_Back", (0.0, 9.75, 1.84), (7.6, 0.24, 3.75), mats["tile_kitchen"], c_int)
    # Cozy dark wooden back-left prep kitchen doorway frame with warm glow
    add_box("Back_Door_Trim", (-1.55, 9.58, 1.18), (1.35, 0.14, 2.36), mats["yakisugi"], c_int)
    add_box("Back_Door_Inner", (-1.55, 9.60, 1.12), (1.10, 0.08, 2.18), mats["cedar"], c_int)
    create_noren_panel("Back_Noren_L", (-1.82, 9.48, 2.18), 0.50, 0.62, mats["noren_indigo"], mats["ivory"], c_int, phase=0.5)
    create_noren_panel("Back_Noren_R", (-1.28, 9.48, 2.18), 0.50, 0.62, mats["noren_red"], mats["ivory"], c_int, phase=1.8)

    # Recessed soffit & subtle warm amber grazing strip
    add_box("Upper_Soffit_Beam", (1.62, 4.2, 2.74), (0.36, 7.6, 0.24), mats["yakisugi"], c_int)
    add_box("Upper_Soffit_LED", (1.42, 4.2, 2.61), (0.03, 7.0, 0.025), mats["led_amber"], c_int)

    # Hanging wooden kifuda menu plaques above the kitchen pass
    for i in range(9):
        ky = 1.6 + i * 0.56
        add_box(
            f"Kifuda_{i}",
            (1.42, ky, 2.38),
            (0.032, 0.19, 0.44),
            mats["hinoki"] if i % 3 != 0 else mats["sign_dark"],
            c_int,
            bevel_width=0.005,
        )
        add_box(
            f"Kifuda_Mark_{i}",
            (1.40, ky, 2.39),
            (0.008, 0.042, 0.26),
            mats["ivory"] if i % 3 == 0 else mats["yakisugi"],
            c_int,
        )

    # Long Hinoki Cypress Counter
    add_box("Hinoki_Counter_Top", (0.95, 3.85, 0.87), (0.88, 7.05, 0.07), mats["hinoki"], c_furn, bevel_width=0.012)
    add_box("Counter_Base_Core", (1.02, 3.85, 0.42), (0.62, 6.90, 0.84), mats["yakisugi"], c_furn)
    for i in range(44):
        sy = 0.46 + i * 0.155
        add_box(f"Counter_Slat_{i}", (0.68, sy, 0.44), (0.04, 0.08, 0.78), mats["cedar"], c_furn)
    add_box("Counter_Under_LED", (0.58, 3.85, 0.80), (0.025, 6.80, 0.018), mats["led_amber"], c_furn)
    add_box("Counter_Kick_LED", (0.68, 3.85, 0.08), (0.025, 6.80, 0.018), mats["led_amber"], c_furn)

    add_box("Hinoki_Counter_Return", (2.15, 7.20, 0.87), (2.25, 0.68, 0.07), mats["hinoki"], c_furn, bevel_width=0.012)

    for i in range(6):
        sy = 0.95 + i * 0.98
        create_stool(f"Counter_Stool_{i}", 0.18, sy, mats, c_furn)

    for i in range(5):
        py = 1.25 + i * 1.15
        add_box(f"Chopstick_Box_{i}", (1.16, py, 0.94), (0.09, 0.24, 0.07), mats["cedar"], c_furn, bevel_width=0.005)
        add_cylinder(f"Condiment_Jar_{i}", (1.18, py + 0.22, 0.96), 0.036, 0.11, mats["ceramic_indigo"], c_furn, verts=14)
    create_ceramic_bowl_stack("Bowl_Stack_A", 1.18, 2.85, 0.90, 4, mats, c_furn, radius=0.095)
    create_ceramic_bowl_stack("Bowl_Stack_B", 1.18, 5.15, 0.90, 5, mats, c_furn, radius=0.098)
    create_ceramic_bowl_stack("Bowl_Stack_C", 1.18, 6.35, 0.90, 4, mats, c_furn, radius=0.095)

    add_box("Side_Table_Top", (-2.12, 3.35, 0.74), (0.86, 1.35, 0.05), mats["hinoki"], c_furn, bevel_width=0.01)
    add_box("Side_Table_Leg", (-2.12, 3.35, 0.36), (0.28, 0.80, 0.72), mats["yakisugi"], c_furn)
    create_stool("Side_Stool_1", -1.52, 3.05, mats, c_furn)
    create_stool("Side_Stool_2", -1.52, 3.65, mats, c_furn)

    for i in range(4):
        ly = 1.45 + i * 1.55
        create_pendant_lamp(f"Pendant_{i}", 0.78, ly, 2.15, 3.60, mats, c_int)

    # ------------------------------------------------------------------
    # ZONE 3: Moody Steaming Open Kitchen (NO blown white TV rectangle!)
    # ------------------------------------------------------------------
    add_box("Kitchen_Prep", (1.65, 8.95, 0.44), (3.4, 0.82, 0.88), mats["steel"], c_kit, bevel_width=0.01)
    # Dark cedar shelving with amber under-shelf lighting + sake/soy glass bottles + stacked ceramic bowls!
    add_box("Kitchen_Shelf_1", (1.45, 9.36, 1.72), (3.2, 0.36, 0.045), mats["cedar"], c_kit)
    add_box("Kitchen_Shelf_1_LED", (1.45, 9.48, 1.69), (2.9, 0.025, 0.018), mats["led_amber"], c_kit)
    add_box("Kitchen_Shelf_2", (1.45, 9.36, 2.28), (3.2, 0.36, 0.045), mats["cedar"], c_kit)
    create_ceramic_bowl_stack("Kit_Bowls_1", 0.50, 9.32, 1.74, 5, mats, c_kit, radius=0.095)
    create_ceramic_bowl_stack("Kit_Bowls_2", 1.15, 9.32, 1.74, 4, mats, c_kit, radius=0.095)
    create_ceramic_bowl_stack("Kit_Bowls_3", 1.85, 9.32, 1.74, 6, mats, c_kit, radius=0.095)
    # Amber glass seasoning bottles along back prep & upper shelf
    for b_idx, bx in enumerate((0.82, 0.94, 2.38, 2.52, 2.66)):
        add_cylinder(f"Bottle_{b_idx}", (bx, 9.30, 1.86), 0.036, 0.24, mats["amber_glass"], c_kit, verts=14)
        add_cylinder(f"Bottle_Neck_{b_idx}", (bx, 9.30, 2.02), 0.016, 0.10, mats["amber_glass"], c_kit, verts=12)
    # Decorative cedar vertical backsplash slat panel below shelf 1
    for i in range(18):
        bx = 0.05 + i * 0.18
        add_box(f"Kit_Accent_Bar_{i}", (bx, 9.60, 1.24), (0.04, 0.04, 0.86), mats["yakisugi"], c_kit)

    # Open Hammered Copper Noodle Boilers (hollow simmering water + bamboo tebo strainers!)
    add_box("Boiler_Base", (1.62, 8.05, 0.42), (1.35, 0.92, 0.84), mats["steel"], c_kit, bevel_width=0.015)
    create_noodle_boiler_pot("Boiler_Pot_1", 1.28, 8.02, 0.82, 0.28, mats, c_kit)
    create_noodle_boiler_pot("Boiler_Pot_2", 1.96, 8.02, 0.82, 0.28, mats, c_kit)

    # Brushed stainless range hood + dark baffle rail
    add_box("Range_Hood", (1.62, 8.15, 2.75), (1.88, 1.25, 0.56), mats["steel"], c_kit, bevel_width=0.02)
    add_box("Range_Hood_Rim", (1.62, 7.52, 2.48), (1.88, 0.05, 0.06), mats["yakisugi"], c_kit)
    add_box("Range_Duct", (1.62, 8.35, 3.35), (0.68, 0.58, 0.72), mats["steel"], c_kit)

    # Hanging wooden ladles & copper skimmer under kitchen rail bar
    add_cylinder("Utensil_Bar", (1.62, 9.10, 1.56), 0.012, 1.9, mats["brass"], c_kit, rot=(0.0, math.pi * 0.5, 0.0))
    for l_idx, lx in enumerate((1.05, 1.38, 1.72, 2.04)):
        add_cylinder(f"Ladle_Handle_{l_idx}", (lx, 9.08, 1.39), 0.008, 0.32, mats["bamboo"] if l_idx % 2 == 0 else mats["steel"], c_kit, verts=8)
        add_cylinder(f"Ladle_Cup_{l_idx}", (lx, 9.08, 1.21), 0.046, 0.036, mats["brass"] if l_idx % 2 == 0 else mats["steel"], c_kit, verts=14, rot=(math.pi * 0.5, 0.0, 0.0))

    # Soft layered golden-backlit rising steam wisps over the copper noodle boilers
    steam_objs = []
    steam_specs = [
        ("Steam_0", (1.28, 7.98, 1.06), (0.78, 1.25), 0.18),
        ("Steam_1", (1.62, 8.05, 1.15), (0.98, 1.48), -0.22),
        ("Steam_2", (1.96, 8.02, 1.08), (0.76, 1.22), 0.35),
        ("Steam_3", (1.56, 8.18, 1.46), (1.18, 1.32), -0.10),
    ]
    for nm, pos, sz, rz in steam_specs:
        so = create_steam_quad(nm, pos, sz, mats["steam"], c_kit, rot_z=rz)
        steam_objs.append((so, pos))

    # ------------------------------------------------------------------
    # World Twilight Shader & Moody Warm-vs-Cool Lighting Rig
    # ------------------------------------------------------------------
    world = bpy.data.worlds.new("Kyoto_BlueHour")
    bpy.context.scene.world = world
    world.use_nodes = True
    wnt = world.node_tree
    wnt.nodes.clear()
    wout = wnt.nodes.new("ShaderNodeOutputWorld")
    bg = wnt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = 0.28

    tc = wnt.nodes.new("ShaderNodeTexCoord")
    sep = wnt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = wnt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (0.015, 0.024, 0.055, 1.0)
    e_mid = ramp.color_ramp.elements.new(0.20)
    e_mid.color = (0.045, 0.068, 0.145, 1.0)
    ramp.color_ramp.elements[1].position = 0.60
    ramp.color_ramp.elements[1].color = (0.008, 0.014, 0.036, 1.0)
    wnt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    wnt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    wnt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    wnt.links.new(bg.outputs["Background"], wout.inputs["Surface"])

    def add_point(name, loc, energy, color, radius=0.16):
        ld = bpy.data.lights.new(name, type="POINT")
        ld.energy = energy
        ld.color = color
        ld.shadow_soft_size = radius
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        link_obj(lo, c_light)
        return lo

    def add_area(name, loc, energy, color, size_x, size_y, rot=(0.0, 0.0, 0.0), spread_deg=95.0):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.shape = "RECTANGLE"
        ld.size = size_x
        ld.size_y = size_y
        ld.energy = energy
        ld.color = color
        if hasattr(ld, "spread"):
            ld.spread = math.radians(spread_deg)
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        lo.rotation_euler = rot
        link_obj(lo, c_light)
        return lo

    # Cool blue-hour exterior rim fill (dramatic warm-vs-cool cinema contrast!)
    add_area("Ext_Twilight_Fill", (-2.2, -6.2, 5.4), 72.0, (0.34, 0.52, 1.0), 5.5, 4.0, rot=(math.radians(28), 0.0, math.radians(-18)))
    # Subtle soft warm wash highlighting the MARUGAME UDON signboard
    add_area("Sign_Graze", (0.0, -3.45, 3.85), 26.0, (1.0, 0.78, 0.48), 2.8, 0.5, rot=(math.radians(78), 0.0, 0.0))

    # Exterior lantern light pools onto wet dark slate pavers
    add_point("Ext_Lantern_L", (-1.52, -1.94, 1.92), 52.0, (1.0, 0.55, 0.20), radius=0.22)
    add_point("Ext_Lantern_R", (1.52, -1.94, 1.92), 52.0, (1.0, 0.55, 0.20), radius=0.22)
    add_point("Ext_Lantern_Red_L", (-3.15, -1.98, 1.95), 28.0, (1.0, 0.16, 0.08), radius=0.20)
    add_point("Ext_Lantern_Red_R", (3.15, -1.98, 1.95), 28.0, (1.0, 0.16, 0.08), radius=0.20)

    # Warm doorway spill drawing eye straight into the restaurant
    add_area("Door_Warm_Spill", (0.0, -0.45, 2.35), 55.0, (1.0, 0.64, 0.28), 1.6, 0.7, rot=(math.radians(52), 0.0, 0.0))

    # Intimate warm pendant pools down the Hinoki counter (high contrast shadows!)
    for i in range(4):
        ly = 1.45 + i * 1.55
        add_point(f"Pendant_Light_{i}", (0.78, ly, 2.00), 48.0, (1.0, 0.62, 0.26), radius=0.12)

    # Soft amber bounce from Shoji wall on left
    add_area("Shoji_Bounce_L", (-2.65, 3.6, 1.85), 42.0, (1.0, 0.66, 0.30), 6.0, 1.6, rot=(0.0, math.radians(-90), 0.0))

    # Dramatic focused warm spotlight over the copper noodle boilers & steam plumes!
    add_area("Kitchen_Downlight", (1.60, 7.95, 2.40), 115.0, (1.0, 0.70, 0.36), 1.65, 1.15, rot=(0.0, 0.0, 0.0), spread_deg=68.0)
    add_area("Kitchen_Shelf_Warm", (1.55, 9.15, 1.62), 38.0, (1.0, 0.54, 0.20), 2.4, 0.45, rot=(math.radians(-68), 0.0, 0.0), spread_deg=85.0)
    # Soft cool shadow-side backlight behind back doorway for depth separation
    add_point("Back_Door_Warm", (-1.55, 9.30, 1.80), 24.0, (1.0, 0.58, 0.26), radius=0.25)

    # ------------------------------------------------------------------
    # Camera Setup (25mm architectural lens for sweeping exterior + interior!)
    # ------------------------------------------------------------------
    cam_data = bpy.data.cameras.new("Walkthrough_Cam")
    cam_data.lens = 24.0
    cam_data.clip_start = 0.05
    cam_data.clip_end = 100.0
    cam_data.dof.use_dof = False
    cam_obj = bpy.data.objects.new("Walkthrough_Cam", cam_data)
    link_obj(cam_obj, get_or_create_collection("07_Camera"))
    bpy.context.scene.camera = cam_obj

    return cam_obj, noren_panels, steam_objs


# ---------------------------------------------------------------------------
# Smooth Procedural Camera Path & Noren Parting Animation
# ---------------------------------------------------------------------------
def smoothstep(edge0, edge1, x):
    t = max(0.0, min(1.0, (x - edge0) / max(1e-6, edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def catmull_rom(pts, t):
    n = len(pts) - 1
    u = max(0.0, min(1.0, t)) * n
    i = min(n - 1, int(math.floor(u)))
    f = u - i
    p0 = pts[max(0, i - 1)]
    p1 = pts[i]
    p2 = pts[min(n, i + 1)]
    p3 = pts[min(n, i + 2)]
    f2 = f * f
    f3 = f2 * f
    return 0.5 * (
        (2.0 * p1)
        + (-p0 + p2) * f
        + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * f2
        + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * f3
    )


CAM_POS_KEYS = [
    Vector((-0.26, -7.45, 1.56)),  # t=0.00  Hero exterior street shot showing full eaves + MARUGAME UDON signboard + lanterns + noren
    Vector((-0.14, -4.45, 1.52)),  # t=0.20  Gliding smoothly along wet slate pavers
    Vector((-0.08, -2.10, 1.48)),  # t=0.36  Approaching doorway as deep indigo/crimson noren curtains part!
    Vector((-0.36, 0.35, 1.46)),   # t=0.52  Crossing threshold into the glowing hall
    Vector((-0.72, 2.95, 1.40)),   # t=0.72  Sweeping down the hinoki counter & pendant lamp aisle
    Vector((-0.26, 4.95, 1.34)),   # t=0.88  Banking toward glowing copper noodle boilers & steam
    Vector((0.28, 6.08, 1.34)),    # t=1.00  Intimate arrival overlooking steaming copper pots & bamboo strainers
]

CAM_LOOK_KEYS = [
    Vector((0.02, -0.40, 1.88)),
    Vector((0.08, 1.90, 1.54)),
    Vector((0.28, 4.10, 1.38)),
    Vector((0.68, 5.90, 1.28)),
    Vector((1.05, 7.35, 1.18)),
    Vector((1.42, 8.20, 1.16)),
    Vector((1.58, 8.35, 1.16)),
]


def apply_frame_state(frame_idx, total_frames, cam_obj, noren_panels, steam_objs):
    t = 0.0 if total_frames <= 1 else (frame_idx - 1) / (total_frames - 1)

    pos = catmull_rom(CAM_POS_KEYS, t)
    look = catmull_rom(CAM_LOOK_KEYS, t)
    direction = look - pos
    rot_quat = direction.to_track_quat("-Z", "Y")
    cam_obj.location = pos
    cam_obj.rotation_euler = rot_quat.to_euler()

    part = smoothstep(0.18, 0.38, t)
    for idx, (panel, base_x, side) in enumerate(noren_panels):
        is_inner = idx in (1, 2)
        slide_x = side * part * (0.76 if is_inner else 0.36)
        swing_rx = -part * (0.50 if is_inner else 0.24) + 0.04 * math.sin(t * math.tau * 1.5 + idx * 0.9)
        sway_ry = side * part * (0.28 if is_inner else 0.14)
        panel.location.x = base_x + slide_x
        panel.location.z = 2.38 + part * 0.08
        panel.rotation_euler = Euler((swing_rx, sway_ry, 0.0), "XYZ")

    for idx, (so, base_pos) in enumerate(steam_objs):
        bx, by, bz = base_pos
        so.location.z = bz + 0.14 * math.sin(t * math.pi * 2.0 + idx * 1.1)
        so.location.x = bx + 0.08 * math.cos(t * math.pi * 1.5 + idx * 0.8)


# ---------------------------------------------------------------------------
# Cycles OPTIX GPU Configuration (Blender 5.3 Safe)
# ---------------------------------------------------------------------------
def configure_cycles(samples, file_format="PNG"):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.render.resolution_x = RES_X
    scene.render.resolution_y = RES_Y
    scene.render.resolution_percentage = 100
    scene.render.use_persistent_data = True

    cprefs = bpy.context.preferences.addons["cycles"].preferences
    gpu_found = False
    for backend in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
        try:
            cprefs.compute_device_type = backend
            cprefs.get_devices()
            matching = [d for d in cprefs.devices if d.type == backend]
            if matching:
                for d in cprefs.devices:
                    d.use = d.type == backend
                scene.cycles.device = "GPU"
                gpu_found = True
                print(f"[KEDAI] Using Cycles backend: {backend}")
                scene.cycles.denoiser = "OPTIX" if backend == "OPTIX" else "OPENIMAGEDENOISE"
                break
        except Exception:
            continue
    if not gpu_found:
        cprefs.compute_device_type = "NONE"
        scene.cycles.device = "CPU"
        scene.cycles.denoiser = "OPENIMAGEDENOISE"

    # Always use sharp OpenImageDenoise (GPU-accelerated on RTX) with albedo + normal passes
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    if hasattr(scene.cycles, "denoising_use_gpu"):
        scene.cycles.denoising_use_gpu = gpu_found
    if hasattr(scene.cycles, "denoising_input_passes"):
        scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    if hasattr(scene.cycles, "denoising_prefilter"):
        scene.cycles.denoising_prefilter = "ACCURATE"

    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
    scene.cycles.transmission_bounces = 4
    scene.cycles.transparent_max_bounces = 6

    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - High Contrast"
    except Exception:
        scene.view_settings.look = "None"
    scene.view_settings.exposure = -0.35
    scene.view_settings.gamma = 1.0

    scene.render.image_settings.file_format = file_format
    if file_format == "WEBP":
        scene.render.image_settings.quality = WEBP_QUALITY
        scene.render.image_settings.color_mode = "RGB"
    else:
        scene.render.image_settings.color_mode = "RGB"


def main():
    t0 = time.time()
    print(f"[KEDAI] Pass 2 Building Japanese Machiya Udon Restaurant (mode={MODE})")
    cam_obj, noren_panels, steam_objs = build_restaurant()

    os.makedirs(os.path.dirname(BLEND_SAVE_PATH), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_SAVE_PATH)

    if MODE in ("full", "batch1", "batch2", "sharp_test"):
        os.makedirs(FULL_OUT_DIR, exist_ok=True)
        configure_cycles(SAMPLES_FULL, file_format="WEBP")
        if MODE == "sharp_test":
            frame_list = SHARP_TEST_FRAMES
        elif MODE == "batch1":
            frame_list = list(range(1, 37))
        elif MODE == "batch2":
            frame_list = list(range(37, TOTAL_FRAMES + 1))
        else:
            frame_list = list(range(1, TOTAL_FRAMES + 1))
        for fi in frame_list:
            ft0 = time.time()
            apply_frame_state(fi, TOTAL_FRAMES, cam_obj, noren_panels, steam_objs)
            out_path = os.path.join(FULL_OUT_DIR, f"frame_{fi:03d}.webp")
            bpy.context.scene.render.filepath = out_path
            bpy.ops.render.render(write_still=True)
            print(f"[KEDAI] Frame {fi:03d}/{TOTAL_FRAMES} ({time.time() - ft0:.2f}s/frame, total {time.time() - t0:.1f}s)")
    else:
        os.makedirs(SCRATCH_PREVIEW_DIR, exist_ok=True)
        configure_cycles(SAMPLES_PREVIEW, file_format="PNG")
        for fi in PREVIEW_FRAMES:
            apply_frame_state(fi, TOTAL_FRAMES, cam_obj, noren_panels, steam_objs)
            out_path = os.path.join(SCRATCH_PREVIEW_DIR, f"preview_{fi:03d}.png")
            bpy.context.scene.render.filepath = out_path
            bpy.ops.render.render(write_still=True)
            print(f"[KEDAI] Preview {fi:03d}/{TOTAL_FRAMES} ({time.time() - t0:.1f}s)")

    print(f"[KEDAI] Done in {time.time() - t0:.1f}s")


main()
