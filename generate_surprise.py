"""
Generates a pixel-by-pixel twilight sakura garden with flowers, stars,
and two cute teddy bears for the post-Chapter-14 Surprise Finale.

Run: python generate_surprise.py
"""
import json
import math
import os
import random
import sys
from collections import OrderedDict

W, H = 128, 92


def clamp(v, lo=0.0, hi=1.0):
    return lo if v < lo else (hi if v > hi else v)


def lerp(a, b, t):
    return a + (b - a) * t


def mix(c1, c2, t):
    t = clamp(t)
    return (
        int(round(lerp(c1[0], c2[0], t))),
        int(round(lerp(c1[1], c2[1], t))),
        int(round(lerp(c1[2], c2[2], t))),
    )


def hx(rgb):
    return f"#{rgb[0]:02x}{rgb[1]:02x}{rgb[2]:02x}"


def put(canvas, x, y, rgb, stage):
    ix, iy = int(round(x)), int(round(y))
    if 0 <= ix < W and 0 <= iy < H:
        canvas[(ix, iy)] = (rgb, stage)


def bezier(p0, p1, p2, t):
    u = 1 - t
    return (
        u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
        u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
    )


def draw_sky(canvas):
    top = (20, 14, 44)
    mid = (52, 36, 84)
    low = (118, 68, 114)
    glow = (255, 196, 178)
    for y in range(H):
        ty = y / (H - 1)
        base = mix(top, mid, ty / 0.58) if ty < 0.58 else mix(mid, low, (ty - 0.58) / 0.42)
        for x in range(W):
            # Soft warm moon glow near upper center
            d = math.hypot((x - W * 0.5) / 56.0, (y - H * 0.28) / 38.0)
            col = mix(base, glow, (max(0.0, 1.0 - d) ** 2.2) * 0.22)
            # Subtle dither band for dreamy pixel feel
            if ((x + y) & 1) == 0:
                col = mix(col, (min(255, col[0] + 4), min(255, col[1] + 3), min(255, col[2] + 6)), 0.35)
            # Coarser stage so sky sweeps softly top-to-bottom
            put(canvas, x, y, col, 0.0 + ty * 0.75)


def draw_stars(canvas):
    rng = random.Random(2027)
    for i in range(42):
        sx = rng.randint(4, W - 5)
        sy = rng.randint(3, 52)
        col = rng.choice([(255, 240, 198), (255, 224, 238), (232, 212, 255), (255, 248, 232)])
        st = 0.8 + i * 0.008
        put(canvas, sx, sy, col, st)
        if i % 7 == 0:
            dim = mix(col, (90, 70, 128), 0.45)
            for ox, oy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                put(canvas, sx + ox, sy + oy, dim, st + 0.01)


def draw_meadow(canvas):
    g_dark = (26, 48, 52)
    g_mid = (46, 86, 76)
    g_light = (84, 134, 102)
    for x in range(W):
        hill = int(74 + 3.5 * math.sin(x * 0.065) + 2.2 * math.cos(x * 0.14 + 0.8))
        for y in range(hill, H):
            ty = (y - hill) / max(1, H - hill)
            col = mix(g_light, g_mid, clamp(ty * 0.9))
            if ty > 0.55:
                col = mix(col, g_dark, (ty - 0.55) / 0.45)
            put(canvas, x, y, col, 1.15 + ty * 0.35)


def draw_sakura_branch(canvas, p0, p1, p2, rng, stage_base):
    bark_d = (58, 34, 52)
    bark_l = (96, 62, 82)
    steps = 90
    centers = []
    for i in range(steps + 1):
        t = i / steps
        cx, cy = bezier(p0, p1, p2, t)
        thick = 1.9 * (1.0 - t * 0.65)
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                if math.hypot(dx, dy) <= thick:
                    put(canvas, cx + dx, cy + dy, bark_l if dy < 0 else bark_d, stage_base + t * 0.45)
        if i % 8 == 0 and t > 0.12:
            centers.append((cx, cy, t))

    # Clusters of delicate pink sakura blossoms along the branch
    p_deep = (224, 114, 152)
    p_mid = (255, 174, 202)
    p_light = (255, 226, 236)
    p_core = (255, 214, 134)
    for idx, (bx, by, t) in enumerate(centers):
        for b in range(rng.randint(2, 4)):
            ox = bx + rng.uniform(-6.5, 6.5)
            oy = by + rng.uniform(-5.0, 5.0)
            rad = rng.uniform(2.2, 3.6)
            st = stage_base + 0.35 + t * 0.45 + b * 0.03
            for dy in range(-4, 5):
                for dx in range(-4, 5):
                    d = math.hypot(dx, dy)
                    if d <= rad:
                        ang = math.atan2(dy, dx)
                        # Soft 5-petal silhouette
                        if d <= rad * (0.76 + 0.24 * math.cos(5 * ang + b)):
                            col = p_core if d < 0.75 else (p_light if dy < 0 else (p_mid if d < rad * 0.72 else p_deep))
                            put(canvas, ox + dx, oy + dy, col, st)


def draw_flower(canvas, cx, cy, petal_col, rim_col, center_col, stage):
    # Tiny green stem
    for sy in range(1, 5):
        put(canvas, cx, cy + sy, (72, 146, 94), stage)
    # Small blossom
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            d = math.hypot(dx, dy)
            if d == 0:
                put(canvas, cx, cy, center_col, stage + 0.05)
            elif d <= 1.5:
                put(canvas, cx + dx, cy + dy, rim_col if dy < 0 else petal_col, stage + 0.02)
            elif abs(dx) == 2 and dy == 0 or abs(dy) == 2 and dx == 0:
                put(canvas, cx + dx, cy + dy, petal_col, stage + 0.01)


def draw_teddy(canvas, cx, cy, fur_d, fur_m, fur_l, muzzle, ear_in, stage_base, flip=1):
    outline = (62, 36, 48)
    blush = (248, 148, 170)
    eye = (44, 24, 34)

    def disc(ox, oy, rx, ry, col_fn, st):
        for dy in range(-int(ry) - 1, int(ry) + 2):
            for dx in range(-int(rx) - 1, int(rx) + 2):
                e = (dx / rx) ** 2 + (dy / ry) ** 2
                if e <= 1.0:
                    put(canvas, cx + ox + dx, cy + oy + dy, col_fn(dx, dy, e), st)

    # Outer round ears
    for side in (-1, 1):
        disc(side * 5.2, -5.8, 2.7, 2.7, lambda dx, dy, e: outline if e > 0.72 else fur_m, stage_base)
        disc(side * 5.2, -5.8, 1.5, 1.5, lambda dx, dy, e: ear_in, stage_base + 0.04)

    # Cute chubby body
    disc(0, 5.8, 6.2, 5.6, lambda dx, dy, e: outline if e > 0.80 else (fur_l if dy < -1 and dx < 1 else (fur_m if dy < 2 else fur_d)), stage_base + 0.08)
    # Soft tummy patch
    disc(0, 6.2, 3.6, 3.3, lambda dx, dy, e: muzzle, stage_base + 0.14)

    # Cute tiny feet
    for side in (-1, 1):
        disc(side * 4.4, 10.2, 2.4, 2.1, lambda dx, dy, e: outline if e > 0.74 else fur_m, stage_base + 0.16)
        disc(side * 4.4, 10.3, 1.1, 0.9, lambda dx, dy, e: ear_in, stage_base + 0.18)

    # Little arm hugging toward the center bear
    disc(flip * 5.0, 5.2, 2.1, 1.8, lambda dx, dy, e: outline if e > 0.72 else fur_l, stage_base + 0.20)
    disc(-flip * 5.4, 5.6, 2.0, 1.9, lambda dx, dy, e: outline if e > 0.72 else fur_m, stage_base + 0.20)

    # Round cozy head
    disc(0, -1.2, 6.8, 5.8, lambda dx, dy, e: outline if e > 0.82 else (fur_l if dy < -1.5 else (fur_m if dy < 2 else fur_d)), stage_base + 0.24)
    # Soft cream snout
    disc(0, 0.6, 2.8, 2.0, lambda dx, dy, e: muzzle, stage_base + 0.28)
    # Rosy cheeks
    put(canvas, cx - 4.0, cy + 0.2, blush, stage_base + 0.31)
    put(canvas, cx - 3.0, cy + 0.2, blush, stage_base + 0.31)
    put(canvas, cx + 3.0, cy + 0.2, blush, stage_base + 0.31)
    put(canvas, cx + 4.0, cy + 0.2, blush, stage_base + 0.31)
    # Cute dark eyes (tiny soft glint)
    put(canvas, cx - 2.5, cy - 1.5, eye, stage_base + 0.32)
    put(canvas, cx + 2.5, cy - 1.5, eye, stage_base + 0.32)
    # Soft little nose & sweet smile
    put(canvas, cx, cy - 0.1, eye, stage_base + 0.34)
    put(canvas, cx - 1, cy + 0.9, (124, 72, 74), stage_base + 0.35)
    put(canvas, cx + 1, cy + 0.9, (124, 72, 74), stage_base + 0.35)


def draw_heart(canvas, cx, cy, stage):
    shape = [
        "0110110",
        "1221221",
        "1222221",
        "0122210",
        "0012100",
        "0001000",
    ]
    cols = {"1": (255, 118, 154), "2": (255, 188, 210)}
    for r, row in enumerate(shape):
        for c, ch in enumerate(row):
            if ch != "0":
                put(canvas, cx + c - 3, cy + r - 3, cols[ch], stage + r * 0.02)


def build_scene():
    canvas = {}
    rng = random.Random(42)

    # Keep the sky gradient in CSS so every pixel in surprise-data.js is a visible
    # star, sakura blossom, flower, meadow tuft, teddy bear, or glowing heart!
    draw_stars(canvas)
    draw_meadow(canvas)

    # Corner sakura branches framing the entire scene
    draw_sakura_branch(canvas, (-4, 8), (22, 16), (42, 6), rng, 1.5)
    draw_sakura_branch(canvas, (W + 3, 10), (W - 24, 18), (W - 44, 7), rng, 1.75)

    # Cute flower meadow lining both sides
    flower_defs = [
        (10, 77, (255, 128, 162), (255, 206, 222), (255, 232, 148)),
        (19, 81, (255, 238, 166), (255, 250, 224), (242, 158, 92)),
        (29, 78, (218, 166, 255), (242, 222, 255), (255, 232, 154)),
        (38, 83, (255, 146, 178), (255, 214, 228), (255, 240, 172)),
        (88, 82, (255, 156, 186), (255, 222, 234), (255, 238, 164)),
        (98, 77, (255, 234, 158), (255, 250, 222), (236, 152, 86)),
        (108, 80, (216, 164, 255), (244, 224, 255), (255, 232, 150)),
        (117, 76, (255, 122, 158), (255, 204, 222), (255, 230, 144)),
        (7, 86, (255, 200, 222), (255, 242, 248), (255, 220, 128)),
        (121, 86, (255, 198, 220), (255, 242, 248), (255, 220, 128)),
    ]
    for i, (fx, fy, pc, rc, cc) in enumerate(flower_defs):
        draw_flower(canvas, fx, fy, pc, rc, cc, 2.3 + i * 0.05)

    # Two adorable cuddling pixel teddies in the lower center
    draw_teddy(
        canvas, 55, 76,
        fur_d=(156, 98, 62),
        fur_m=(206, 142, 92),
        fur_l=(236, 182, 132),
        muzzle=(252, 232, 208),
        ear_in=(242, 168, 182),
        stage_base=2.85,
        flip=1,
    )
    draw_teddy(
        canvas, 73, 76,
        fur_d=(186, 152, 126),
        fur_m=(232, 208, 186),
        fur_l=(250, 236, 220),
        muzzle=(255, 248, 240),
        ear_in=(248, 178, 194),
        stage_base=3.15,
        flip=-1,
    )
    # Floating heart right between the two teddies
    draw_heart(canvas, 64, 64, 3.6)

    # Group pixels into clean render order (quantized slightly for tiny file size)
    ordered = sorted(canvas.items(), key=lambda kv: (round(kv[1][1], 2), kv[0][1], kv[0][0]))
    palette = OrderedDict()
    pixels = []
    for (x, y), (rgb, _st) in ordered:
        q = (rgb[0] // 6 * 6, rgb[1] // 6 * 6, rgb[2] // 6 * 6)
        c = hx(q)
        idx = palette.get(c)
        if idx is None:
            idx = len(palette)
            palette[c] = idx
        pixels.append([x, y, idx])

    return {"w": W, "h": H, "palette": list(palette.keys()), "pixels": pixels}


def main():
    data = build_scene()
    out_dir = os.path.dirname(os.path.abspath(__file__))
    js_path = os.path.join(out_dir, "surprise-data.js")
    with open(js_path, "w", encoding="utf-8") as f:
        f.write("// Generated by generate_surprise.py (pixel-by-pixel sakura garden & teddies)\n")
        f.write("window.SURPRISE_DATA=" + json.dumps(data, separators=(",", ":")) + ";\n")
    print(f"Wrote {js_path}: {len(data['pixels'])} pixels, {len(data['palette'])} colors, {os.path.getsize(js_path)} bytes")

    if len(sys.argv) > 1:
        from PIL import Image, ImageDraw
        scale = 6
        img = Image.new("RGB", (W * scale, H * scale), (20, 14, 44))
        draw = ImageDraw.Draw(img)
        for x, y, ci in data["pixels"]:
            draw.rectangle([x * scale, y * scale, (x + 1) * scale - 1, (y + 1) * scale - 1], fill=data["palette"][ci])
        img.save(sys.argv[1])
        print(f"Saved preview to {sys.argv[1]}")


if __name__ == "__main__":
    main()
