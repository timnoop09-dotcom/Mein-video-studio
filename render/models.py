"""Places ray-marched models (astronaut, spacecraft, test body) into a frame."""
import math
import numpy as np
from . import astronaut as A
from .components.camera_rig import rot


def model_rot(spec):
    Ry = rot([0, 1, 0], math.radians(spec.get("yaw", 0)))
    Rx = rot([1, 0, 0], math.radians(spec.get("pitch", 0)))
    Rz = rot([0, 0, 1], math.radians(spec.get("roll", 0)))
    return Ry @ Rx @ Rz


def bbox(cam, pos, R, center, radius, scale=1.0):
    c = pos + R @ (np.asarray(center) * scale)
    rad = radius * scale
    if c[2] - rad < 0.05:
        return 0, cam.W, 0, cam.H
    p = cam.project_cam(c)
    pr = rad / (c[2] - rad) / cam.tanx * cam.W / 2 * 1.15 + 4
    x0 = int(max(0, p[0] - pr)); x1 = int(min(cam.W, p[0] + pr))
    y0 = int(max(0, p[1] - pr)); y1 = int(min(cam.H, p[1] + pr))
    return x0, x1, y0, y1


def draw(img, cam, spec, kind, P, T, sky, tex, light, t=0.0, look=(1, 1, 1, 1, 1), stretch=0.0):
    if kind == "astro":
        prims, flag = A.astronaut(spec.get("pose", "float"), t)
        center, radius = (0, 1.0, 0), 1.25
    elif kind == "craft":
        prims, flag = A.spacecraft()
        center, radius = (0, 0, 0), 4.4
    else:
        prims, flag = A.test_body(stretch)
        center, radius = (0, 0, 0), 1.0 + 3.0 * stretch
    scale = spec.get("scale", 1.0)
    R = model_rot(spec)
    pos = np.array([spec["x"], spec["y"], spec["z"]], float)
    x0, x1, y0, y1 = bbox(cam, pos, R, center, radius, scale)
    if x1 <= x0 or y1 <= y0:
        return None
    C = np.stack([cam.r, cam.u, cam.f], 1)
    Mw = C @ R
    sh, key = light
    A.render_model(img, np.array([cam.tanx, cam.tany]), np.ascontiguousarray(R), np.ascontiguousarray(Mw), pos,
                   float(scale), np.ascontiguousarray(prims), flag, sh, key, P, T.rtab, T.phinf, T.alph, sky, tex,
                   x0, x1, y0, y1, np.array(look, float))
    c = pos + R @ (np.asarray(center) * scale)
    return cam.project_cam(c)
