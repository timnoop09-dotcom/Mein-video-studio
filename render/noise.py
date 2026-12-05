"""Hash-based value noise / fBm shared by all procedural layers (numba)."""
import math
import numba as nb

JIT = dict(fastmath={"nsz", "arcp", "contract", "afn", "reassoc"}, cache=True, error_model="numpy")


@nb.njit(**JIT)
def hash3(x, y, z, seed):
    h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    h = h ^ (h >> 16)
    return (h & 0xFFFFFF) / 16777216.0


@nb.njit(**JIT)
def vnoise3(x, y, z, seed):
    xi = math.floor(x); yi = math.floor(y); zi = math.floor(z)
    fx = x - xi; fy = y - yi; fz = z - zi
    ix = int(xi); iy = int(yi); iz = int(zi)
    ux = fx * fx * (3 - 2 * fx); uy = fy * fy * (3 - 2 * fy); uz = fz * fz * (3 - 2 * fz)
    a = hash3(ix, iy, iz, seed); b = hash3(ix + 1, iy, iz, seed)
    c = hash3(ix, iy + 1, iz, seed); d = hash3(ix + 1, iy + 1, iz, seed)
    e = hash3(ix, iy, iz + 1, seed); f = hash3(ix + 1, iy, iz + 1, seed)
    g = hash3(ix, iy + 1, iz + 1, seed); h = hash3(ix + 1, iy + 1, iz + 1, seed)
    k0 = a + (b - a) * ux; k1 = c + (d - c) * ux
    k2 = e + (f - e) * ux; k3 = g + (h - g) * ux
    l0 = k0 + (k1 - k0) * uy; l1 = k2 + (k3 - k2) * uy
    return l0 + (l1 - l0) * uz


@nb.njit(**JIT)
def fbm3(x, y, z, octaves, seed):
    s = 0.0; amp = 0.5; norm = 0.0
    for o in range(octaves):
        s += amp * vnoise3(x, y, z, seed + o * 17)
        norm += amp
        x = x * 2.03 + 1.7; y = y * 2.03 - 3.1; z = z * 2.03 + 0.6
        amp *= 0.5
    return s / norm


@nb.njit(**JIT)
def ridge3(x, y, z, octaves, seed):
    s = 0.0; amp = 0.5; norm = 0.0
    for o in range(octaves):
        n = 1.0 - abs(2.0 * vnoise3(x, y, z, seed + o * 31) - 1.0)
        s += amp * n * n
        norm += amp
        x = x * 2.1 + 3.3; y = y * 2.1 + 1.2; z = z * 2.1 - 2.4
        amp *= 0.5
    return s / norm


@nb.njit(**JIT)
def clamp(x, a, b):
    return a if x < a else (b if x > b else x)


@nb.njit(**JIT)
def smoothstep(a, b, x):
    t = clamp((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)
