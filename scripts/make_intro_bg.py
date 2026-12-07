# /// script
# requires-python = ">=3.11"
# dependencies = ["opencv-python-headless", "numpy"]
# ///
"""Intro slide background for CSE SEC A: THE BOYS EDITION.

Redraws the same two grainy lit spheres and corner halos as sec-a-wraped, tuned to the
Boys GC's crimson-red-on-black 'THE BOYS EDITION' palette with film grain.
"""
import os
import sys

import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 720, 1284
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def halo(cx, cy, sigma, color, k):
    d2 = (xx - cx) ** 2 + (yy - cy) ** 2
    return np.exp(-d2 / (2 * sigma ** 2))[..., None] * color * k


def sphere(cx, cy, r, light, color):
    dx, dy = (xx - cx) / r, (yy - cy) / r
    d = np.sqrt(dx ** 2 + dy ** 2)
    lit = np.clip((dx * light[0] + dy * light[1] + 0.55) / 1.4, 0, 1) ** 1.25
    shade = (0.04 + 0.96 * lit)[..., None] * color
    edge = np.clip((1 - d) * r / 1.5, 0, 1)[..., None]
    return shade, edge


# BGR colours matching the Boys GC crimson red + molten tangerine/amber aesthetic
crimson = np.array([34, 28, 228], dtype=np.float32)   # #E41C22
ember = np.array([38, 120, 245], dtype=np.float32)    # #F57826

img = np.zeros((H, W, 3), np.float32) + 5
img += halo(-30, 90, 180, crimson, 0.48) + halo(750, 1230, 200, ember, 0.45)
cs, ce = sphere(250, 525, 302, (-0.62, -0.78), crimson)
es, ee = sphere(468, 772, 300, (0.62, 0.78), ember)
img = img * (1 - ee) + es * ee
img = img * (1 - ce) + cs * ce

# Film grain matching sec-a-wraped's tactile look
rng = np.random.default_rng(23)
mono = rng.normal(0, 1, (H, W, 1)).astype(np.float32)
chroma = rng.normal(0, 1, (H, W, 3)).astype(np.float32)
noise = mono * 10.5 + chroma * 4.5
lum = cv2.cvtColor(np.clip(img, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)[..., None]
img = img + noise * np.clip(lum / 60.0, 0.12, 1.25)

dst = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "site", "public", "intro-bg.webp")
cv2.imwrite(dst, np.clip(img, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82])
print(dst)
