"""
Generates a pixel-by-pixel 3-rose bouquet tied with a pink ribbon
for the opening intro animation, writing compact pixel data to rose-data.js.

Run: python generate_rose.py
"""
import json
import math
import os
import sys
from collections import OrderedDict

W, H = 96, 114


def clamp(v, lo=0.0, hi=1.0):
    return lo if v < lo else (hi if v > hi else v)


def lerp(a, b, t):
    return a + (b - a) * t


def mix_rgb(c1, c2, t):
    t = clamp(t)
    return (
        int(round(lerp(c1[0], c2[0], t))),
        int(round(lerp(c1[1], c2[1], t))),
        int(round(lerp(c1[2], c2[2], t))),
    )


def hex_color(rgb):
    return f"#{rgb[0]:02x}{rgb[1]:02x}{rgb[2]:02x}"


def bezier(p0, p1, p2, t):
    u = 1 - t
    return (
        u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
        u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
    )


def set_px(canvas, x, y, rgb, stage):
    ix, iy = int(round(x)), int(round(y))
    if 0 <= ix < W and 0 <= iy < H:
        canvas[(ix, iy)] = (rgb, stage)


def draw_stem(canvas, p0, p1, p2, thickness, stage_base):
    steps = 160
    dark_g = (32, 78, 56)
    mid_g = (58, 128, 86)
    hi_g = (118, 186, 128)
    for i in range(steps + 1):
        t = i / steps
        cx, cy = bezier(p0, p1, p2, t)
        for ox in range(-2, 3):
            for oy in range(-1, 2):
                d = math.hypot(ox, oy)
                if d <= thickness:
                    shade = clamp(0.5 - ox * 0.35 + (1 - t) * 0.15)
                    col = mix_rgb(dark_g, hi_g, shade) if shade > 0.55 else mix_rgb(dark_g, mid_g, shade * 1.6)
                    set_px(canvas, cx + ox, cy + oy, col, stage_base + t * 0.9)


def draw_leaf(canvas, origin, angle, length, width, stage_base):
    ca, sa = math.cos(angle), math.sin(angle)
    ox, oy = origin
    edge_dark = (26, 66, 48)
    body = (52, 118, 78)
    vein = (132, 198, 134)
    tip = (92, 162, 108)
    # Bounding box scan for crisp filled pixel leaf
    max_r = int(length + width + 4)
    for dy in range(-max_r, max_r + 1):
        for dx in range(-max_r, max_r + 1):
            u = dx * ca + dy * sa       # along leaf
            v = -dx * sa + dy * ca      # across leaf
            if u < 0 or u > length:
                continue
            tu = u / length
            # Teardrop leaf profile with subtle wave
            half_w = width * math.sin(math.pi * (tu ** 0.78)) * (1.0 + 0.08 * math.sin(tu * 14))
            if abs(v) <= half_w:
                edge_t = abs(v) / max(half_w, 0.001)
                midrib = 1.0 if abs(v) < 0.75 else 0.0
                # Soft lateral veins
                lat_v = 1.0 if abs((u * 0.55 - abs(v) * 1.15) % 4.6) < 0.55 and edge_t < 0.75 else 0.0
                if midrib:
                    col = mix_rgb(vein, tip, tu * 0.4)
                elif edge_t > 0.78:
                    col = mix_rgb(body, edge_dark, (edge_t - 0.78) / 0.22)
                else:
                    light = clamp(0.35 + (0.45 if v < 0 else 0.0) + tu * 0.25 + lat_v * 0.28)
                    col = mix_rgb(body, tip, light)
                set_px(canvas, ox + dx, oy + dy, col, stage_base + tu * 0.7)


def draw_rose(canvas, center, radius, palette, stage_base, spin=0.0):
    """
    Sculpts a layered spiral rose using concentric rounded petals
    with velvety inner shadow, rich mid-tone, and glowing curled rim.
    palette = (deep_shadow, mid_crimson, bright_petal, highlight_rim, warm_core)
    """
    cx, cy = center
    deep, mid, bright, rim, core = palette

    # Build rings from outer petals inward so inner rings overlap cleanly
    rings = [
        # (n_petals, r_scale, y_squash, petal_bulge, phase, tone_shift, rim_boost)
        (6, 1.00, 0.90, 0.22, 0.15 + spin, 0.18, 0.55),
        (5, 0.84, 0.88, 0.24, 0.78 + spin, 0.34, 0.72),
        (5, 0.67, 0.87, 0.25, 1.45 + spin, 0.50, 0.82),
        (4, 0.50, 0.86, 0.23, 2.08 + spin, 0.64, 0.92),
        (4, 0.34, 0.86, 0.21, 0.50 + spin, 0.78, 0.96),
        (3, 0.20, 0.88, 0.19, 1.65 + spin, 0.90, 1.00),
    ]

    r_max = int(math.ceil(radius * 1.28))

    # Deep rounded calyx directly behind the outer petals (subtle rim, no blocky bulge)
    for dy in range(-r_max, r_max + 1):
        for dx in range(-r_max, r_max + 1):
            rr = math.hypot(dx, dy / 0.91)
            ang = math.atan2(dy / 0.91, dx)
            edge = radius * (0.98 + 0.08 * math.cos(5 * (ang + spin)))
            if rr <= edge:
                set_px(canvas, cx + dx, cy + dy, mix_rgb(deep, (22, 10, 28), 0.25), stage_base)

    for r_idx, (n_petals, r_scale, y_sq, bulge, phase, tone_shift, rim_boost) in enumerate(rings):
        ring_r = radius * r_scale
        ring_stage = stage_base + 0.25 + r_idx * 0.22
        for dy in range(-r_max, r_max + 1):
            for dx in range(-r_max, r_max + 1):
                ny = dy / y_sq
                rr = math.hypot(dx, ny)
                ang = math.atan2(ny, dx)
                wave = 0.5 + 0.5 * math.cos(n_petals * (ang + phase))
                petal_edge = ring_r * (1.0 - bulge * 0.58 + bulge * (wave ** 0.72))
                if rr <= petal_edge:
                    rn = rr / max(petal_edge, 0.001)
                    top_light = clamp(0.5 - (dx / max(radius, 1)) * 0.26 - (dy / max(radius, 1)) * 0.45)
                    crease = wave ** 0.75
                    # Strong velvety shadow base inside each ring so spiral pops crisply
                    if rn < 0.30:
                        col = mix_rgb(deep, mid, (rn / 0.30) * 0.45 + tone_shift * 0.22)
                    elif rn < 0.76:
                        t_mid = (rn - 0.30) / 0.46
                        col = mix_rgb(deep, mid, 0.55 + t_mid * 0.45)
                        col = mix_rgb(col, bright, clamp(t_mid * 0.55 + crease * 0.26 + top_light * 0.24 + tone_shift * 0.16))
                    else:
                        lip = clamp((rn - 0.76) / 0.24) ** 1.15
                        col = mix_rgb(bright, rim, clamp(0.22 + lip * rim_boost * (0.58 + 0.42 * top_light)))
                    # Crisp dark fold line outlining outer edge of each overlapping petal ring
                    if rn > 0.93 and r_idx > 0:
                        col = mix_rgb(col, rim, 0.45 * top_light)
                    if rn < 0.20 and r_idx >= 1:
                        col = mix_rgb(col, deep, 0.65)
                    if wave < 0.18 and rn > 0.35:
                        col = mix_rgb(col, deep, 0.62 * (1.0 - wave / 0.18))
                    if r_idx >= 4 and rn < 0.50:
                        col = mix_rgb(col, core, (1.0 - rn / 0.50) * 0.55)
                    ang_norm = (ang + math.pi) / (2 * math.pi)
                    set_px(canvas, cx + dx, cy + dy, col, ring_stage + ang_norm * 0.18)

    # Tight darker spiral heart dot so each rose center reads unmistakably
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            rr = math.hypot(dx, dy)
            if rr <= 1.7:
                col = mix_rgb(deep, core, 0.18 if rr > 0.85 else 0.72)
                set_px(canvas, cx + dx, cy + dy, col, stage_base + 1.8)


def draw_ribbon(canvas, cx, cy, stage_base):
    """Draws a crisp satin pink ribbon bow with two wide sculpted loops, knot & forked tails."""
    outline = (132, 38, 80)
    shadow = (176, 68, 118)
    mid = (242, 124, 170)
    bright = (255, 188, 214)
    sheen = (255, 228, 238)

    # Left & right flowing swallowtail ribbons
    for side in (-1, 1):
        p0 = (cx + side * 2.5, cy + 2.5)
        p1 = (cx + side * 12.5, cy + 12.5)
        p2 = (cx + side * 16.5, cy + 25.0)
        steps = 110
        for i in range(steps + 1):
            t = i / steps
            x, y = bezier(p0, p1, p2, t)
            half_w = 2.0 + 1.2 * t
            for ox in range(-4, 5):
                ao = abs(ox)
                if ao <= half_w:
                    if t > 0.87 and ao < (t - 0.87) * 16:
                        continue
                    if ao > half_w - 0.65:
                        col = mix_rgb(shadow, outline, 0.45)
                    else:
                        shade = clamp(0.55 - (ox / max(half_w, 1)) * 0.35 + (1 - abs(t - 0.45)) * 0.22)
                        col = mix_rgb(shadow, bright, shade) if shade < 0.74 else mix_rgb(bright, sheen, (shade - 0.74) / 0.26)
                    set_px(canvas, x + ox, y, col, stage_base + 0.55 + t * 0.35)

    # Wide distinct left & right bow loops with crisp dark inner cutout
    for side in (-1, 1):
        for dy in range(-8, 8):
            for dx in range(1, 17):
                u = dx  # distance outward from center knot
                # Loop flares upward & outward like a real bow
                v = dy + 0.22 * (u - 6)
                t_u = clamp((u - 1.5) / 13.5)
                half_h = 1.9 + 4.9 * math.sin(math.pi * (t_u ** 0.72))
                if abs(v) <= half_h:
                    edge_d = abs(v) / max(half_h, 0.001)
                    # Deep hollow fold line near the inner half of each loop
                    inner_fold = (3.5 < u < 11.5) and abs(v + 0.2) < (1.6 * math.sin(math.pi * ((u - 3.5) / 8.0)))
                    if edge_d > 0.82 or u > 14.8:
                        col = mix_rgb(shadow, outline, 0.5)
                    elif inner_fold:
                        col = mix_rgb(outline, shadow, 0.28)
                    else:
                        light = clamp(0.42 - (v / max(half_h, 1)) * 0.45 + 0.22 * (1 - t_u * 0.35))
                        col = mix_rgb(mid, bright, light) if light < 0.72 else mix_rgb(bright, sheen, (light - 0.72) / 0.28)
                    set_px(canvas, cx + side * dx, cy + dy - 1, col, stage_base + 0.18 + t_u * 0.30)

    # Pinched center knot (clearly divides left & right loops)
    for dy in range(-3, 4):
        for dx in range(-3, 4):
            if (dx / 3.4) ** 2 + (dy / 3.2) ** 2 <= 1.0:
                edge = (dx / 3.4) ** 2 + (dy / 3.2) ** 2
                if edge > 0.72:
                    col = outline
                else:
                    light = clamp(0.55 - dy * 0.16 - dx * 0.08)
                    col = mix_rgb(mid, sheen, clamp((light - 0.30) * 1.3))
                set_px(canvas, cx + dx, cy + dy, col, stage_base + 0.48)


def draw_sparkles(canvas, stage_base):
    gold = (255, 232, 166)
    pink = (255, 198, 218)
    cream = (255, 248, 232)
    pts = [
        (16, 20, cream, True),
        (79, 17, gold, True),
        (11, 56, pink, False),
        (85, 58, cream, True),
        (48, 8, gold, True),
        (31, 14, pink, False),
        (65, 12, cream, False),
        (18, 79, gold, False),
        (77, 81, pink, False),
        (34, 88, cream, False),
        (63, 91, gold, False),
        (8, 36, gold, False),
        (88, 34, pink, False),
    ]
    for i, (x, y, col, cross) in enumerate(pts):
        st = stage_base + i * 0.06
        set_px(canvas, x, y, col, st)
        if cross:
            dim = mix_rgb(col, (140, 110, 180), 0.35)
            for ox, oy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                set_px(canvas, x + ox, y + oy, dim, st + 0.02)


def build_bouquet():
    canvas = {}

    # 1. Stems (drawn first)
    draw_stem(canvas, (46, 46), (45, 72), (46, 106), 1.4, 0.0)
    draw_stem(canvas, (26, 54), (36, 72), (53, 103), 1.25, 0.12)
    draw_stem(canvas, (66, 54), (56, 72), (39, 103), 1.25, 0.22)

    # 2. Lush emerald & sage leaves framing the bouquet
    leaves = [
        ((38, 65), -2.55, 22, 7.6, 1.05),
        ((54, 65), -0.58, 22, 7.6, 1.15),
        ((34, 58), -2.85, 18, 6.2, 1.25),
        ((58, 58), -0.30, 18, 6.2, 1.32),
        ((41, 70), 2.82, 16, 5.5, 1.40),
        ((51, 70), 0.32, 16, 5.5, 1.46),
        ((46, 52), -1.85, 15, 5.2, 1.50),
        ((46, 52), -1.25, 15, 5.2, 1.54),
    ]
    for orig, ang, length, width, st in leaves:
        draw_leaf(canvas, orig, ang, length, width, st)

    # 3. Left & right blush/ruby roses
    blush_rose = (
        (108, 26, 62),
        (194, 66, 108),
        (246, 134, 166),
        (255, 214, 226),
        (255, 176, 198),
    )
    ruby_rose = (
        (98, 18, 52),
        (182, 42, 86),
        (238, 96, 132),
        (255, 196, 212),
        (255, 156, 178),
    )
    hero_rose = (
        (92, 14, 44),
        (178, 30, 68),
        (240, 74, 112),
        (255, 206, 220),
        (255, 140, 168),
    )

    draw_rose(canvas, (26, 48), 14.5, blush_rose, 2.2, spin=0.4)
    draw_rose(canvas, (66, 49), 14.5, ruby_rose, 2.7, spin=1.1)
    # 4. Center hero rose overlaps cleanly in front
    draw_rose(canvas, (46, 33), 18.5, hero_rose, 3.2, spin=0.0)

    # 5. Pink satin ribbon bow tied at the waist
    draw_ribbon(canvas, 46, 75, 1.7)

    # 6. Golden stardust sparkles around the bloom
    draw_sparkles(canvas, 5.3)

    # Order pixels by animation stage, then gentle radial/scanline order
    ordered = sorted(canvas.items(), key=lambda kv: (round(kv[1][1], 3), kv[0][1], kv[0][0]))

    palette = OrderedDict()
    pixels = []
    for (x, y), (rgb, _stage) in ordered:
        # Quantize slightly to keep palette ultra compact while staying lush
        q = (rgb[0] // 4 * 4, rgb[1] // 4 * 4, rgb[2] // 4 * 4)
        hx = hex_color(q)
        idx = palette.get(hx)
        if idx is None:
            idx = len(palette)
            palette[hx] = idx
        pixels.append([x, y, idx])

    return {
        "w": W,
        "h": H,
        "palette": list(palette.keys()),
        "pixels": pixels,
    }


def main():
    data = build_bouquet()
    out_dir = os.path.dirname(os.path.abspath(__file__))
    js_path = os.path.join(out_dir, "rose-data.js")
    with open(js_path, "w", encoding="utf-8") as f:
        f.write("// Generated by generate_rose.py (pixel-by-pixel rose bouquet)\n")
        f.write("window.ROSE_DATA=" + json.dumps(data, separators=(",", ":")) + ";\n")
    print(f"Wrote {js_path}: {len(data['pixels'])} pixels, {len(data['palette'])} colors, {os.path.getsize(js_path)} bytes")

    # Optional PNG preview path passed as argv[1]
    if len(sys.argv) > 1:
        from PIL import Image, ImageDraw
        scale = 6
        img = Image.new("RGB", (W * scale, H * scale), (22, 16, 42))
        draw = ImageDraw.Draw(img)
        for x, y, ci in data["pixels"]:
            col = data["palette"][ci]
            draw.rectangle(
                [x * scale, y * scale, (x + 1) * scale - 1, (y + 1) * scale - 1],
                fill=col,
            )
        img.save(sys.argv[1])
        print(f"Saved preview to {sys.argv[1]}")


if __name__ == "__main__":
    main()
