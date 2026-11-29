"""The Warrior drawn by code as pixel art in Kyle's reference style (docs/design/smooth-characters.md, "The style
prompt"): about 84 pixels tall, every pixel whole, three or four flat tones a material lit from the upper left, a
near-black line round the figure and between the plates, a muted earthy palette with crimson as the one accent.

Each part is a polygon at true pixel size (no smoothing) with a depth; parts are shaded from their own shape (a dome
from the distance to their edge, banded to the material's tones), then lined where something nearer covers them.
Usage: python3 scripts/charstyle/knight.py OUTDIR   writes knight.png (1x) and knight-x6.png
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

W, H = 80, 100
LINE = (14, 11, 16)

# Ramps, darkest to lightest (the last is a highlight used a pixel or two at a time on metal).
IRON = [(20, 19, 26), (42, 42, 54), (72, 75, 92), (120, 128, 148), (200, 208, 222)]
LEATHER = [(30, 20, 14), (54, 36, 24), (82, 57, 36), (112, 80, 50)]
CLOAK = [(26, 18, 14), (44, 30, 22), (66, 46, 32), (88, 64, 44)]
CRIMSON = [(46, 10, 14), (90, 20, 24), (140, 31, 34), (184, 58, 48)]
GOLD = [(74, 52, 16), (138, 100, 32), (196, 154, 58), (232, 202, 120)]
STEEL = [(70, 76, 90), (128, 138, 154), (186, 194, 206), (236, 240, 244)]
CLOTH = [(20, 18, 22), (34, 31, 38), (52, 48, 58), (72, 68, 80)]

# Light from the upper left and toward the viewer.
L = np.array([-0.62, -0.72, 0.62])
L = L / np.linalg.norm(L)

parts = []  # (name, ramp, depth, polygon, kind)


def part(name, ramp, depth, pts, kind="metal"):
    parts.append((name, ramp, depth, pts, kind))


# ---- the figure (x right, y down; feet on y = 97) ----
# Cloak, behind everything: tight on the left, swept out to the right on the wind, ragged at the hem.
part("cloak", CLOAK, 0, [(24, 25), (44, 23), (54, 29), (63, 37), (71, 50), (76, 64), (75, 78), (71, 74), (70, 86), (66, 80),
                          (63, 92), (59, 84), (56, 93), (52, 86), (48, 90), (45, 80), (40, 76), (30, 78), (21, 76), (17, 84),
                          (15, 75), (12, 80), (12, 60), (15, 42), (19, 30)], "cloth")
part("lining", CRIMSON, 1, [(50, 30), (58, 36), (65, 46), (71, 60), (72, 70), (68, 66), (64, 56), (58, 46), (53, 38)], "cloth")
# The back leg (his left, on the screen's right): weight on it, braced out wide.
part("thigh_b", LEATHER, 2, [(37, 55), (44, 55), (48, 70), (41, 71)], "cloth")
part("greave_b", IRON, 3, [(43, 71), (49, 70), (52, 87), (46, 88)])
part("knee_b", IRON, 4, [(41, 67), (49, 66), (50, 72), (42, 74)])
part("boot_b", IRON, 3, [(45, 87), (52, 86), (57, 93), (57, 97), (45, 97)])
# The torso.
part("breast", IRON, 5, [(25, 25), (44, 25), (46, 32), (45, 44), (41, 49), (28, 49), (24, 44), (23, 32)])
part("fauld", IRON, 6, [(24, 48), (45, 48), (47, 58), (22, 58)])
part("belt", LEATHER, 7, [(23, 46), (46, 46), (46, 50), (23, 50)], "cloth")
part("tabard", CRIMSON, 8, [(30, 49), (38, 49), (40, 75), (37, 71), (35, 77), (33, 71), (30, 76), (29, 70)], "cloth")
# The front leg (his right, on the screen's left): stepping out.
part("thigh_f", LEATHER, 9, [(25, 56), (32, 56), (28, 70), (21, 69)], "cloth")
part("greave_f", IRON, 10, [(19, 72), (26, 72), (23, 88), (17, 87)])
part("knee_f", IRON, 11, [(19, 67), (27, 67), (28, 73), (20, 75)])
part("boot_f", IRON, 10, [(15, 87), (24, 87), (24, 97), (10, 97), (10, 93)])
# The far pauldron and the shield on the left arm, held a little forward.
part("pauld_b", IRON, 12, [(42, 23), (49, 24), (53, 29), (52, 35), (45, 35), (42, 30)])
part("shield", CRIMSON, 13, [(41, 34), (60, 32), (61, 46), (58, 55), (51, 63), (45, 56), (42, 47)])
# The head: gorget, closed great helm, a short spike.
part("gorget", IRON, 14, [(28, 20), (41, 20), (43, 26), (26, 26)])
part("helm", IRON, 15, [(28, 9), (33, 6), (38, 6), (42, 9), (43, 21), (40, 23), (30, 23), (27, 20)])
part("spike", IRON, 14, [(34, 1), (36, 1), (37, 7), (33, 7)])
# The near pauldron, big and round, and the sword arm hanging down to the hilt at the hip.
part("arm_f", IRON, 16, [(12, 33), (20, 34), (20, 44), (12, 44)])
part("pauld_f", IRON, 17, [(14, 26), (22, 22), (29, 24), (31, 30), (28, 35), (19, 38), (13, 35)])
part("fore_f", IRON, 18, [(11, 42), (19, 42), (20, 50), (12, 51)])
# The sword: the blade down across the front of the body to the ground, the hilt in the fist at the hip.
part("blade", STEEL, 19, [(18, 57), (21, 56), (44, 94), (43, 96), (41, 95)])
part("grip", LEATHER, 19, [(14, 44), (17, 43), (19, 53), (16, 54)], "cloth")
part("pommel", GOLD, 20, [(13, 40), (16, 40), (16, 43), (13, 43)])
part("hand_f", IRON, 21, [(10, 46), (20, 45), (22, 54), (11, 56)])
part("guard", GOLD, 22, [(10, 57), (25, 53), (26, 55), (11, 59)])


def rasterize():
    depth = np.full((H, W), -1, int)
    label = np.full((H, W), -1, int)
    for i, (_, _, d, pts, _) in enumerate(parts):
        m = Image.new("L", (W, H), 0)
        ImageDraw.Draw(m).polygon(pts, fill=1, outline=1)
        m = np.array(m, bool) & (d >= depth)
        depth[m], label[m] = d, i
    return label, depth


def shade(label):
    img = np.zeros((H, W, 3), np.uint8)
    alpha = np.zeros((H, W), bool)
    for i, (name, ramp, _, pts, kind) in enumerate(parts):
        full = Image.new("L", (W, H), 0)
        ImageDraw.Draw(full).polygon(pts, fill=1, outline=1)
        full = np.array(full, bool)
        m = label == i
        if not m.any():
            continue
        # A dome over the part's whole shape (so a covered part still shades as one piece), banded.
        d = ndimage.distance_transform_edt(np.pad(full, 1))[1:-1, 1:-1]
        h = np.sqrt(np.minimum(d, 7.0 if kind == "metal" else 5.0))
        h = ndimage.gaussian_filter(h, 1.0)
        gy, gx = np.gradient(h)
        n = np.dstack([-gx, -gy, np.full_like(h, 0.55 if kind == "metal" else 0.9)])
        n /= np.linalg.norm(n, axis=2, keepdims=True)
        s = n @ L
        # Across the whole piece too: its left lit, its right in shade (a dome alone leaves a big plate one flat grey).
        ys, xs = np.nonzero(full)
        cx, cy, w, hh = xs.mean(), ys.mean(), max(4, np.ptp(xs)), max(4, np.ptp(ys))
        gx2, gy2 = np.meshgrid(np.arange(W), np.arange(H))
        k = 0.42 if kind == "metal" else 0.25
        s = s - k * (gx2 - cx) / w - k * 0.5 * (gy2 - cy) / hh
        tones = len(ramp) - (1 if kind == "metal" else 0)
        cuts = [0.05, 0.4, 0.72] if kind == "metal" else [0.28, 0.6, 0.84]
        idx = np.digitize(s, cuts[: tones - 1])
        cols = np.array(ramp[:tones])[np.clip(idx, 0, tones - 1)]
        img[m] = cols[m]
        alpha |= m
    return img, alpha


def lines(img, alpha, label, depth):
    out = img.copy()
    for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
        nb_a = np.roll(np.roll(alpha, dy, 0), dx, 1)
        nb_d = np.roll(np.roll(depth, dy, 0), dx, 1)
        nb_l = np.roll(np.roll(label, dy, 0), dx, 1)
        edge = alpha & ~nb_a
        # A line where a nearer part covers this one (one pixel on the further part).
        under = alpha & nb_a & (nb_d > depth) & (nb_l != label)
        out[edge | under] = LINE
    return out


def ring(i):
    """The pixels one in from a part's edge (where its rim is painted)."""
    name, ramp, _, pts, _ = parts[i]
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).polygon(pts, fill=1, outline=1)
    m = np.array(m, bool)
    e1 = ndimage.binary_erosion(m)
    return e1 & ~ndimage.binary_erosion(e1)


def details(img, label):
    idx = {p[0]: i for i, p in enumerate(parts)}
    # The shield's gold rim, lit on the upper left; the chevron.
    r = ring(idx["shield"]) & (label == idx["shield"])
    ys, xs = np.nonzero(r)
    for y, x in zip(ys, xs):
        img[y, x] = GOLD[3] if (x < 47 and y < 45) or y < 35 else GOLD[2] if x < 52 else GOLD[1]
    im = Image.fromarray(img)
    d = ImageDraw.Draw(im)
    px = lambda x, y, c: d.point((x, y), fill=c)
    ln = lambda a, b, c: d.line([a, b], fill=c, width=1)
    d.polygon([(44, 51), (51, 43), (58, 51), (58, 55), (51, 47), (44, 55)], fill=GOLD[2])
    ln((44, 51), (51, 43), GOLD[3]); ln((51, 47), (58, 55), GOLD[0])
    ln((47, 37), (54, 41), CRIMSON[0]); px(48, 38, CRIMSON[3])
    # The visor: a black slit, breaths below it, a gold band down the crown.
    ln((30, 13), (40, 13), (5, 4, 7)); ln((30, 14), (40, 14), (5, 4, 7))
    for x in (36, 38, 40):
        px(x, 17, (5, 4, 7))
    ln((35, 7), (35, 12), GOLD[2]); px(34, 8, GOLD[3])
    # Gold edges: the gorget, the pauldrons' rims, the belt buckle.
    ln((28, 25), (42, 25), GOLD[1])
    ln((14, 35), (28, 34), GOLD[2]); ln((19, 37), (27, 36), GOLD[0])
    ln((44, 34), (52, 34), GOLD[1])
    for p in [(33, 47), (34, 47), (33, 48), (34, 48)]:
        px(*p, GOLD[2])
    px(33, 47, GOLD[3])
    # Rivets on the near pauldron; plate seams on the breastplate and fauld; a dent.
    for p in [(18, 28), (23, 26), (27, 31)]:
        px(*p, GOLD[2])
    ln((26, 37), (31, 40), IRON[0]); ln((43, 36), (39, 40), IRON[0])
    ln((23, 53), (46, 53), LINE)
    px(38, 31, IRON[0]); px(37, 30, IRON[3])
    # The blade: its lit edge and its fuller.
    ln((19, 58), (42, 94), STEEL[3]); ln((20, 60), (41, 92), STEEL[1])
    # The fist's knuckles over the grip.
    ln((13, 50), (19, 49), IRON[0]); px(13, 48, IRON[4])
    # Folds in the cloak and tabard.
    for a, b in [((60, 44), (70, 72)), ((54, 46), (59, 82)), ((16, 50), (15, 72))]:
        ln(a, b, CLOAK[0])
    ln((34, 52), (34, 70), CRIMSON[1])
    return np.array(im)


def highlights(img, label, alpha):
    # One or two bright pixels on the upper-left edge of each metal plate.
    for i, (name, ramp, _, _, kind) in enumerate(parts):
        if kind != "metal" or ramp is not IRON:
            continue
        m = label == i
        top = m & ~np.roll(m, 1, 0) & ~np.roll(m, 1, 1)
        ys, xs = np.nonzero(top & (img == np.array(IRON[3])).all(2))
        for y, x in list(zip(ys, xs))[:2]:
            img[y, x] = IRON[4]
    return img


def main(out):
    label, depth = rasterize()
    img, alpha = shade(label)
    img = highlights(img, label, alpha)
    img = details(img, label)
    img = lines(img, alpha, label, depth)
    rgba = np.dstack([img, np.where(alpha, 255, 0).astype(np.uint8)])
    Image.fromarray(rgba, "RGBA").save(f"{out}/knight.png")
    big = Image.fromarray(rgba, "RGBA").resize((W * 6, H * 6), Image.NEAREST)
    bg = Image.new("RGBA", big.size, (58, 60, 70, 255))
    bg.alpha_composite(big)
    bg.save(f"{out}/knight-x6.png")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
