"""CameraRig: orbit camera around the black hole (units of M) with yaw/pitch/roll
offsets, easing between keyframes and screen projection helpers."""
import math
import numpy as np

KEYS = ("r", "incl", "az", "yaw", "pitch", "roll", "fov")
DEFAULT = dict(r=40.0, incl=8.0, az=0.0, yaw=0.0, pitch=0.0, roll=0.0, fov=60.0)


def ease(t):
    """Gentle in-out: keeps some velocity at the cut so motion never 'parks'."""
    t = min(max(t, 0.0), 1.0)
    s = t * t * (3 - 2 * t)
    return 0.45 * t + 0.55 * s


def lerp_keys(a, b, t, log_r=True):
    out = {}
    for k in KEYS:
        va = a.get(k, DEFAULT[k]); vb = b.get(k, va)
        if k == "r" and log_r:
            out[k] = math.exp(math.log(va) + (math.log(vb) - math.log(va)) * t)
        else:
            out[k] = va + (vb - va) * t
    return out


def rot(axis, ang):
    axis = np.asarray(axis, float); axis = axis / np.linalg.norm(axis)
    c, s = math.cos(ang), math.sin(ang)
    x, y, z = axis
    return np.array([[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s],
                     [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s],
                     [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]])


class Camera:
    def __init__(self, p, width, height, visor=False):
        self.p = p
        self.W, self.H = width, height
        incl, az = math.radians(p["incl"]), math.radians(p["az"])
        self.e1 = np.array([math.cos(incl) * math.cos(az), math.cos(incl) * math.sin(az), math.sin(incl)])
        self.pos = self.e1 * p["r"]
        f = -self.e1
        up = np.array([0, 0, 1.0])
        r = np.cross(f, up); r /= np.linalg.norm(r)
        u = np.cross(r, f)
        yaw = math.radians(p["yaw"] + (180 if visor else 0))
        R = rot(u, -yaw)
        f, r = R @ f, R @ r
        R = rot(r, math.radians(p["pitch"]))
        f, u = R @ f, R @ u
        R = rot(f, math.radians(p["roll"]))
        r, u = R @ r, R @ u
        self.f, self.r, self.u = f, r, u
        self.tanx = math.tan(math.radians(p["fov"]) / 2)
        self.tany = self.tanx * height / width
        self.pix = 2 * self.tanx / width

    def vec(self):
        return np.array([*self.f, *self.r, *self.u, self.tanx, self.tany], np.float64)

    def project_dir(self, d):
        """World direction -> pixel (x, y), or None if behind the camera."""
        d = np.asarray(d, float)
        z = d @ self.f
        if z <= 1e-6:
            return None
        x = (d @ self.r) / z / self.tanx
        y = (d @ self.u) / z / self.tany
        return ((x + 1) / 2 * self.W, (1 - y) / 2 * self.H)

    def to_world(self, v):
        """Camera-space (x right, y up, z forward) -> world direction."""
        return v[0] * self.r + v[1] * self.u + v[2] * self.f

    def project_cam(self, v):
        """Camera-space point (metres) -> pixel."""
        x, y, z = v
        if z <= 1e-6:
            return None
        return ((x / z / self.tanx + 1) / 2 * self.W, (1 - y / z / self.tany) / 2 * self.H)
