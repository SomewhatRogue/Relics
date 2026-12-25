# The painter's cells (main.ts) laid on ground and put in a sheet; or, `far`, on the checker's own empty frames, measured as measure.py does.
import sys, json, base64
import numpy as np
from PIL import Image, ImageDraw
d = json.load(open(sys.argv[1])); z = d['zoom']; L = np.array([.2126, .7152, .0722])
def cell(k):
    w, h = k['w'], k['h']; a = np.frombuffer(base64.b64decode(k['rgb']), np.uint8).reshape(h, w, 3).astype(float); t = np.frombuffer(base64.b64decode(k['thru']), np.uint8).reshape(h, w, 1) / 255
    if k.get('back'):
        g = Image.open(k['back']).convert('RGB'); g = np.asarray(g.resize((w, h), Image.NEAREST)).astype(float)
    else:
        r = np.random.RandomState(3); g = np.array([66, 58, 42.]) + (r.rand(h // 3 + 1, w // 5 + 1).repeat(3, 0).repeat(5, 1)[:h, :w, None] - .5) * 14
    return a * (1 - np.ceil(1 - t)) * 0 + np.where(t == 0, a, g * t), g, t
cs = [(k, *cell(k)) for k in d['cells']]
for k, im, g, t in cs:
    if not k.get('back'): continue
    m = (np.abs(im - g).max(-1) > 7); la, lz = (im * L).sum(-1), (g * L).sum(-1); s = []
    for so, x0, x1, y0, y1 in k['spots']:
        x0, x1, y0, y1 = [int(max(0, v)) for v in (x0, x1, y0, y1)]; b = np.zeros_like(m); b[y0:y1, x0:x1] = (t[y0:y1, x0:x1, 0] == 0)
        ys = np.where(b.any(1))[0]
        if not len(ys): s.append(f'{so} none'); continue
        top, bot = ys.min(), ys.max(); b[int(top + (bot - top) * .86):] = False
        from scipy import ndimage as nd
        ring = nd.binary_dilation(b, iterations=7) & ~nd.binary_dilation(m, iterations=1); ring = ring if ring.sum() > 30 else ~m
        s.append(f"{so} {la[b].mean():.0f}/{lz[ring].mean():.0f}={la[b].mean() / lz[ring].mean():.2f} dE{np.linalg.norm(im[b].mean(0) - g[ring].mean(0)):.0f} h{bot - top}")
    print(k['label'], '|', ' | '.join(s))
if d.get('crop'):
    x, y, w, h = d['crop']; cs = [(k, im[y:y + h, x:x + w], g, t) for k, im, g, t in cs]
W = max(im.shape[1] for _, im, _, _ in cs) * z; H = max(im.shape[0] for _, im, _, _ in cs) * z + 13; c = min(d['cols'], len(cs)); r = -(-len(cs) // c)
o = Image.new('RGB', (W * c, H * r), (17, 17, 17)); q = ImageDraw.Draw(o)
for i, (k, im, _, _) in enumerate(cs):
    p = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)); x, y = (i % c) * W, (i // c) * H
    o.paste(p.resize((p.width * z, p.height * z), Image.NEAREST), (x, y + 13)); q.text((x + 2, y + 1), k['label'], fill=(255, 226, 122))
o.save(sys.argv[2]); print(sys.argv[2], o.size)
