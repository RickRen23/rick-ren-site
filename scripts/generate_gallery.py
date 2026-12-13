"""Render actual mathematical curves for the gallery; no image service required.

Requires Pillow and NumPy. Run: python scripts/generate_gallery.py
"""
from pathlib import Path
import colorsys
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

DEST = Path(__file__).resolve().parents[1] / "public" / "images" / "gallery"
DEST.mkdir(parents=True, exist_ok=True)
W, H, SCALE = 1600, 1200, 1.5


def rotation(points):
    a, b = .46, -.35
    ry = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]])
    rz = np.array([[math.cos(b), -math.sin(b), 0], [math.sin(b), math.cos(b), 0], [0, 0, 1]])
    return points @ ry.T @ rz.T


def render(name, curves, hues):
    all_points = np.concatenate(curves)
    lo, hi = all_points[:, :2].min(axis=0), all_points[:, :2].max(axis=0)
    center = (lo + hi) / 2
    scale = min(W * .79 / (hi[0] - lo[0]), H * .77 / (hi[1] - lo[1]))
    zlo, zhi = all_points[:, 2].min(), all_points[:, 2].max()
    # A low-contrast radial field makes the curves legible without fake axes.
    yy, xx = np.mgrid[0:H, 0:W]
    halo = np.exp(-(((xx - W * .5) / (W * .48)) ** 2 + ((yy - H * .48) / (H * .53)) ** 2) * 2)
    bg = np.stack([10 + halo * 5, 15 + halo * 9, 21 + halo * 13], axis=-1).astype(np.uint8)
    base = Image.fromarray(bg).resize((int(W * SCALE), int(H * SCALE)))
    ink = Image.new("RGB", base.size, (0, 0, 0))
    draw = ImageDraw.Draw(ink)
    segments = []
    for points, hue in zip(curves, hues):
        screen = (points[:, :2] - center) * scale
        screen[:, 0] += W / 2
        screen[:, 1] = H / 2 - screen[:, 1]
        for i in range(len(points) - 1):
            depth = (points[i, 2] - zlo) / max(1e-9, zhi - zlo)
            h = hue if isinstance(hue, float) else hue[i]
            color = tuple(round(v * 255) for v in colorsys.hsv_to_rgb(h % 1, .52, .35 + .64 * depth))
            segments.append((points[i, 2], tuple(screen[i] * SCALE), tuple(screen[i + 1] * SCALE), color))
    for _, p, q, color in sorted(segments, key=lambda part: part[0]):
        draw.line((p, q), fill=color, width=round(1.5 * SCALE))
    glow = ink.filter(ImageFilter.GaussianBlur(5 * SCALE))
    from PIL import ImageChops
    result = ImageChops.screen(base, ImageChops.screen(ink, glow))
    result.resize((W, H), Image.Resampling.LANCZOS).save(DEST / name, quality=91, method=6)
    print(name)


def hopf():
    curves, hues = [], []
    t = np.linspace(0, 2 * math.pi, 460)
    for alpha in (.49, .73):
        for beta in np.linspace(0, 2 * math.pi, 28, endpoint=False):
            x = math.cos(alpha) * np.cos(t)
            y = math.cos(alpha) * np.sin(t)
            z = math.sin(alpha) * np.cos(t + beta)
            w = math.sin(alpha) * np.sin(t + beta)
            curves.append(rotation(np.stack([x / (1 - w), y / (1 - w), z / (1 - w)], axis=-1)))
            hues.append(float(.45 + beta / (2 * math.pi) * .48))
    render("hopf-fibers.webp", curves, hues)


def trefoil():
    t = np.linspace(0, 2 * math.pi, 900)
    points = np.stack([(2 + np.cos(3*t))*np.cos(2*t), (2 + np.cos(3*t))*np.sin(2*t), np.sin(3*t)], axis=-1)
    tangent = np.gradient(points, axis=0)
    tangent /= np.linalg.norm(tangent, axis=1)[:, None]
    normal = np.cross(tangent, np.array([0., 0., 1.]))
    normal /= np.linalg.norm(normal, axis=1)[:, None]
    binormal = np.cross(tangent, normal)
    curves, hues = [], []
    for phi in np.linspace(0, 2*math.pi, 30, endpoint=False):
        tube = points + .27 * (math.cos(phi)*normal + math.sin(phi)*binormal)
        curves.append(rotation(tube))
        hues.append(float(.48 + phi / (2*math.pi) * .35))
    for i in range(0, len(t), 18):
        phi = np.linspace(0, 2*math.pi, 90)
        ring = points[i] + .27 * (np.cos(phi)[:, None]*normal[i] + np.sin(phi)[:, None]*binormal[i])
        curves.append(rotation(ring))
        hues.append(float(.48 + i / len(t) * .35))
    render("trefoil-knot.webp", curves, hues)


def lorenz():
    def f(p):
        x, y, z = p
        return np.array([10*(y-x), x*(28-z)-y, x*y-8*z/3])
    p, dt, trace = np.array([.1, 0., 0.]), .006, []
    for step in range(22000):
        k1 = f(p)
        k2 = f(p + dt*k1/2)
        k3 = f(p + dt*k2/2)
        k4 = f(p + dt*k3)
        p = p + dt*(k1+2*k2+2*k3+k4)/6
        if step > 2000:
            trace.append([p[0] + .16*p[1], p[2], p[1]])
    points = np.array(trace)
    render("lorenz-attractor.webp", [points], [np.linspace(.49, .88, len(points))])


if __name__ == "__main__":
    hopf()
    trefoil()
    lorenz()
