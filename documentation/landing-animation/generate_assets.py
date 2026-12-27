"""
Generates the transparent animation layers used by the NexHouz landing page background.
  clouds-far.webp / clouds-near.webp   seamless horizontal tiles (drift left -> right)
  water-ripples-a.webp / -b.webp       seamless horizontal tiles of faint ripple streaks
  water-glints-1..3.webp               sparkles placed ON the real sun reflections of landing-1777.jpg
Requires: numpy, scipy, pillow.   Run:  python generate_assets.py <landing-1777.jpg> <output-dir>
"""
import sys, os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

def periodic_noise(W, H, seed, ax, ay, beta, lo=0.0):
    """Seamless (periodic in x and y) 1/f^beta noise, stretched by ax/ay; zero mean, unit std."""
    rng = np.random.default_rng(seed)
    fx = np.fft.fftfreq(W)[None, :] * W
    fy = np.fft.fftfreq(H)[:, None] * H
    f = np.sqrt((fx * ax) ** 2 + (fy * ay) ** 2)
    f[0, 0] = 1
    amp = f ** (-beta)
    amp[0, 0] = 0
    if lo: amp *= (f > lo)
    spec = amp * np.exp(2j * np.pi * rng.random((H, W)))
    n = np.real(np.fft.ifft2(spec))
    n -= n.mean(); n /= n.std()
    return n

def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

def clouds(seed, W=1792, H=256, ax=0.55, ay=1.0, beta=1.55, thr=0.55, soft=0.55, cap=0.85, detail=0.38, top_bias=0.35):
    base = periodic_noise(W, H, seed, ax, ay, beta)
    fine = periodic_noise(W, H, seed + 7, ax * 0.35, ay * 0.35, 1.2)
    v = base + detail * fine
    yy = np.linspace(0, 1, H)[:, None]
    v = v + top_bias * (1 - yy) * 2 - 0.6                       # denser high up, thinning toward the horizon
    alpha = smoothstep(thr, thr + soft, v) * cap
    alpha *= smoothstep(1.0, 0.55, yy)                           # fade out before the landmarks
    # sunset lighting: lit from the lower left (sun), warm peach where the cloud is thin / shaded
    dens = gaussian_filter(v, 1.2)
    sh = np.roll(np.roll(dens, 3, axis=1), -3, axis=0)           # sample toward lower-left
    light = np.clip(0.80 + 0.70 * (dens - sh), 0, 1)
    warm = np.array([255, 214, 186], float); white = np.array([255, 253, 248], float); cool = np.array([176, 190, 224], float)
    col = warm[None, None] * (1 - light[..., None]) + white[None, None] * light[..., None]
    shade = (smoothstep(0.2, 1.4, v) * (1 - light))[..., None]
    col = col * (1 - 0.55 * shade) + cool[None, None] * 0.55 * shade
    rgba = np.dstack([np.clip(col, 0, 255), alpha * 255]).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')

def ripples(seed, W=1792, H=124):
    """Long horizontal streaks: warm-white highlights and faint blue troughs, stronger toward the viewer (bottom)."""
    n = periodic_noise(W, H, seed, 0.05, 2.2, 1.35)
    n2 = periodic_noise(W, H, seed + 3, 0.11, 1.3, 1.1)
    v = n + 0.5 * n2
    yy = np.linspace(0, 1, H)[:, None]
    gain = 0.35 + 0.65 * yy
    hi = smoothstep(0.7, 2.2, v) * 0.32 * gain
    lo = smoothstep(0.8, 2.4, -v) * 0.20 * gain
    a = np.clip(hi + lo, 0, 1)
    col = np.where((hi >= lo)[..., None], np.array([255, 238, 205], float), np.array([70, 92, 135], float))
    rgba = np.dstack([np.broadcast_to(col, (H, W, 3)), a * 255]).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')

def glints(plate_water_rgb, seed, count):
    """Sparkles drawn where the real reflections are brightest and warmest."""
    H, W, _ = plate_water_rgb.shape
    lum = plate_water_rgb.mean(axis=2)
    warm = plate_water_rgb[..., 0] - plate_water_rgb[..., 2]
    score = np.clip(lum - np.percentile(lum, 55), 0, None) ** 2 * (0.5 + np.clip(warm, 0, 120) / 120.0)
    score[:6] = 0                                                # keep clear of the shoreline
    p = (score / score.sum()).ravel()
    rng = np.random.default_rng(seed)
    idx = rng.choice(p.size, size=count, p=p)
    ys, xs = np.divmod(idx, W)
    canvas = np.zeros((H, W), np.float32)
    for x, y in zip(xs, ys):
        depth = y / H
        L = rng.uniform(5, 14 + 22 * depth)                      # longer glints nearer the viewer
        sx, sy = L / 2.6, rng.uniform(0.55, 0.95)
        r = int(sx * 3) + 1
        x0, x1 = max(0, int(x) - r), min(W, int(x) + r + 1)
        y0, y1 = max(0, int(y) - 2), min(H, int(y) + 3)
        gx = np.exp(-((np.arange(x0, x1) - x) ** 2) / (2 * sx * sx))[None, :]
        gy = np.exp(-((np.arange(y0, y1) - y) ** 2) / (2 * sy * sy))[:, None]
        canvas[y0:y1, x0:x1] += rng.uniform(0.55, 1.0) * gy * gx
    a = np.clip(canvas, 0, 1)
    rgba = np.zeros((H, W, 4), np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = 255, 241, 208
    rgba[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')

if __name__ == '__main__':
    plate, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    def save(im, name, q=82):
        im.save(os.path.join(out, name), 'WEBP', quality=q, alpha_quality=q, method=6)
    save(clouds(11, ax=1.15, ay=1.7, beta=1.35, thr=0.80, soft=0.65, cap=0.95, detail=0.55, top_bias=0.30), 'clouds-near.webp')
    save(clouds(23, W=1792, H=256, ax=1.9, ay=2.8, beta=1.25, thr=1.0, soft=0.5, cap=0.70, detail=0.6, top_bias=0.45), 'clouds-far.webp')
    save(ripples(5), 'water-ripples-a.webp')
    save(ripples(17), 'water-ripples-b.webp')
    img = np.array(Image.open(plate).convert('RGB'))
    h = img.shape[0]; water = img[int(round(h * 700 / 823)):, :, :]
    for i, (seed, n) in enumerate([(1, 700), (2, 650), (3, 600)], 1):
        save(glints(water, seed, n), f'water-glints-{i}.webp', 85)
    print('done', water.shape)
