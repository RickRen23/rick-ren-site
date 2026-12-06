#!/usr/bin/env python3
"""Render the zeta domain-coloring portrait and the critical-line data.

The image is a build-time asset: the site never evaluates zeta in the browser.
Install the one Python dependency into the project directory:

    python -m pip install --target .pydeps mpmath
    python scripts/generate_zeta.py
"""

from __future__ import annotations

import argparse
import colorsys
import json
import math
import sys
import time
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DEPS = ROOT / ".pydeps"
if DEPS.is_dir():
    sys.path.insert(0, str(DEPS))

try:
    import mpmath as mp
except ImportError:  # pragma: no cover - friendly setup message
    raise SystemExit(
        "mpmath is missing. Run:\n"
        "  python -m pip install --target .pydeps mpmath"
    )

X_MIN, X_MAX = -4.0, 4.0
Y_MIN, Y_MAX = -4.0, 4.0
DEFAULT_SIZE = 720
DEFAULT_WORKERS = 6
DEFAULT_DPS = 12


def colorize(value: complex) -> tuple[int, int, int]:
    """A muted domain coloring: hue is argument, light is modulus."""
    modulus = abs(value)
    if not math.isfinite(modulus):
        return (10, 12, 16)

    argument = math.atan2(value.imag, value.real)
    hue = (argument + math.pi) / (2.0 * math.pi)
    light = modulus / (1.0 + modulus)
    saturation = 0.52 - 0.22 * light
    value_light = 0.15 + 0.80 * (light**0.52)

    # Faint level sets make the modulus legible without turning the image into a rainbow.
    logmod = math.log(modulus + 1e-9)
    contour = abs(((logmod * 1.7) % 1.0) - 0.5)
    if contour < 0.052:
        value_light *= 0.70

    red, green, blue = colorsys.hsv_to_rgb(hue, max(0.0, saturation), min(1.0, value_light))
    return (int(red * 255), int(green * 255), int(blue * 255))


def render_row(args: tuple[int, int, int, int]) -> tuple[int, bytes]:
    row_index, width, height, dps = args
    mp.mp.dps = dps
    row = bytearray()
    for column in range(width):
        sigma = X_MIN + ((column + 0.5) / width) * (X_MAX - X_MIN)
        t = Y_MAX - ((row_index + 0.5) / height) * (Y_MAX - Y_MIN)
        row.extend(colorize(complex(mp.zeta(mp.mpc(sigma, t)))))
    return row_index, bytes(row)


def render_image(size: int, workers: int, dps: int, output: Path) -> None:
    started = time.time()
    rows: list[bytes | None] = [None] * size
    jobs = [(row, size, size, dps) for row in range(size)]

    if workers > 1:
        try:
            with ProcessPoolExecutor(max_workers=workers) as pool:
                futures = [pool.submit(render_row, job) for job in jobs]
                for done, future in enumerate(as_completed(futures), start=1):
                    row_index, data = future.result()
                    rows[row_index] = data
                    if done % max(1, size // 10) == 0 or done == size:
                        print(f"  rows {done}/{size}", flush=True)
        except (OSError, PermissionError) as error:
            # Some sandboxes forbid the named pipes multiprocessing needs on Windows.
            print(f"  parallel workers unavailable ({error}); rendering sequentially", flush=True)
            rows = [None] * size
            workers = 1

    if workers <= 1:
        for row_index, job in enumerate(jobs, start=1):
            index, data = render_row(job)
            rows[index] = data
            if row_index % max(1, size // 10) == 0 or row_index == size:
                print(f"  rows {row_index}/{size}", flush=True)

    raw = b"".join(row for row in rows if row is not None)
    image = Image.frombytes("RGB", (size, size), raw)
    output.parent.mkdir(parents=True, exist_ok=True)
    image.save(output, "WEBP", quality=88, method=6)
    print(f"wrote {output} ({size}x{size}) in {time.time() - started:.1f}s", flush=True)


def render_critical_path(output: Path, samples: int = 1601, dps: int = 15) -> None:
    """Sample ζ(1/2 + it) as a parameterized curve in the complex plane."""
    mp.mp.dps = dps
    t_values = np.linspace(0.0, 40.0, samples)
    points: list[list[float]] = []
    for t in t_values:
        z = mp.zeta(mp.mpc(0.5, float(t)))
        points.append(
            [
                round(float(t), 3),
                round(float(z.real), 5),
                round(float(z.imag), 5),
            ]
        )

    zeros = [
        14.134725,
        21.022040,
        25.010858,
        30.424876,
        32.935062,
        37.586178,
        40.918719,
        43.327073,
        48.005151,
        49.773832,
    ]
    payload = {
        "tMax": 40.0,
        "points": points,
        "zeros": zeros,
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(f"wrote {output} ({samples} samples)", flush=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--size", type=int, default=DEFAULT_SIZE, help="square image edge in pixels")
    parser.add_argument("--workers", type=int, default=DEFAULT_WORKERS)
    parser.add_argument("--dps", type=int, default=DEFAULT_DPS)
    parser.add_argument("--skip-image", action="store_true")
    parser.add_argument("--skip-line", action="store_true")
    args = parser.parse_args()

    if not args.skip_image:
        render_image(args.size, max(1, args.workers), args.dps, ROOT / "public/images/zeta-domain.webp")
    if not args.skip_line:
        render_critical_path(ROOT / "src/content/zeta-critical-line.json")


if __name__ == "__main__":
    main()
