"""
Generates a cute 14-item pixel-art collectible sticker pack (12x12 grids)
plus a larger pixel BTS lightstick (ARMY Bomb) for Chapter 12!

Run: python generate_stickers.py
"""
import json
import os


def parse_sprite(rows, cmap):
    h = len(rows)
    w = len(rows[0])
    pts = []
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != "." and ch in cmap:
                pts.append([x, y, cmap[ch]])
    return {"w": w, "h": h, "pts": pts}


def build_pack():
    sprites = {}

    # 1. Sparkle heart / fireworks (Ch 1)
    sprites["ch1"] = parse_sprite([
        "....g..g....",
        "...ggg.gg...",
        ".p..g..g..y.",
        "ppp..yy..yyy",
        ".p..yyyy..y.",
        "...yy..yy...",
        "..r..rr..r..",
        ".rrr.rr.rrr.",
        "..rrrrrrrr..",
        "...rrrrrr...",
        "....rrrr....",
        ".....rr.....",
    ], {"g": "#fff3b0", "p": "#ffb8d2", "y": "#ffe28a", "r": "#ff7fa5"})

    # 2. Cute love envelope (Ch 2)
    sprites["ch2"] = parse_sprite([
        "............",
        ".wwwwwwwwww.",
        "wwllllllllww",
        "wllwllllwllw",
        "wllwwllwwllw",
        "wlllrrrrlllw",
        "wlllrrrrlllw",
        "wllwwrrwwllw",
        "wllwllllwllw",
        "wllllllllllw",
        ".wwwwwwwwww.",
        "............",
    ], {"w": "#fff7ec", "l": "#f5d7e3", "r": "#ff7fa5"})

    # 3. Classroom bow / pencil (Ch 3)
    sprites["ch3"] = parse_sprite([
        "............",
        "........pp..",
        ".......prrp.",
        "......pyyyp.",
        ".....pyyyp..",
        "....pyyyp...",
        "...pyyyp....",
        "..pyyyp.....",
        "..ccyp......",
        "..ccc.......",
        "..d.........",
        "............",
    ], {"p": "#f7d5b8", "r": "#ff9eb9", "y": "#ffe296", "c": "#f2cba8", "d": "#44314e"})

    # 4. Movie ticket (Ch 4)
    sprites["ch4"] = parse_sprite([
        "............",
        ".rrrrrrrrrr.",
        "rwwwwwwwwwwr",
        "rwppppppppwr",
        ".wppgppgppw.",
        ".wppppppppw.",
        ".wppgppgppw.",
        "rwppppppppwr",
        "rwwwwwwwwwwr",
        ".rrrrrrrrrr.",
        "............",
        "............",
    ], {"r": "#d96c8e", "w": "#fff6ea", "p": "#ffc4d4", "g": "#ffe28a"})

    # 5. Cute lunchbox / tiffin (Ch 5)
    sprites["ch5"] = parse_sprite([
        "....gggg....",
        "...g....g...",
        "..ssssssss..",
        ".swwwwwwwws.",
        ".srrwwwwyys.",
        ".srrwwwwyys.",
        "..ssssssss..",
        ".spppppppps.",
        ".spppppppps.",
        "..ssssssss..",
        "...ssssss...",
        "............",
    ], {"g": "#d6d9e8", "s": "#b5bed4", "w": "#fffaf0", "r": "#ff89a3", "y": "#ffd478", "p": "#f4b9c8"})

    # 6. Cozy 4:30 clock (Ch 6)
    sprites["ch6"] = parse_sprite([
        "...yyyyyy...",
        "..ywwwwwwy..",
        ".yw..dd..wy.",
        ".yw..dd..wy.",
        "yw...dd...wy",
        "yw...dd...wy",
        "yw...ddd..wy",
        "yw....ddd.wy",
        ".yw...dd.wy.",
        ".yw......wy.",
        "..ywwwwwwy..",
        "...yyyyyy...",
    ], {"y": "#ffd480", "w": "#fff8ee", "d": "#593b52"})

    # 7. Pink ribbon rose (Ch 7)
    sprites["ch7"] = parse_sprite([
        "....rrrr....",
        "...rpppppr..",
        "..rppddpppr.",
        "..rpprrppr..",
        "...rrrrrr...",
        "....gggg....",
        ".pp..gg..pp.",
        "prrppggpprrp",
        ".pppggggppp.",
        "...pr..rp...",
        "..pp....pp..",
        "............",
    ], {"r": "#e85d88", "p": "#ffa8c5", "d": "#b83562", "g": "#6ab584"})

    # 8. Sparkling ring (Ch 8)
    sprites["ch8"] = parse_sprite([
        ".....cc.....",
        "....cwwc....",
        "...cwwwwc...",
        "....cyyc....",
        "...y....y...",
        "..y......y..",
        "..y......y..",
        "..y......y..",
        "...y....y...",
        "....yyyy....",
        "............",
        "............",
    ], {"c": "#bce9ff", "w": "#ffffff", "y": "#ffd97d"})

    # 9. Cute seafood shrimp (Ch 9)
    sprites["ch9"] = parse_sprite([
        "............",
        "...oooooo...",
        "..oowwwwoo..",
        ".oowooooow..",
        ".oo...ddoo..",
        "..oo....oo..",
        "...ooooooo..",
        "....o..ooo..",
        "...ww...oo..",
        "..www.......",
        "............",
        "............",
    ], {"o": "#ff8d72", "w": "#ffe0d2", "d": "#44314e"})

    # 10. Adventure backpack (Ch 10)
    sprites["ch10"] = parse_sprite([
        "....bbbb....",
        "...b....b...",
        "..bbbbbbbb..",
        ".bllllllllb.",
        ".bllwwwwllb.",
        ".bllllllllb.",
        ".bllrrrrllb.",
        ".bllrrrrllb.",
        ".bllllllllb.",
        "..bbbbbbbb..",
        "............",
        "............",
    ], {"b": "#5d7cb8", "l": "#8fb0e8", "w": "#fff5dc", "r": "#ffd0c6"})

    # 11. Bubbling hot pot (Ch 11)
    sprites["ch11"] = parse_sprite([
        "..w..w..w...",
        "...w..w..w..",
        ".ssssssssss.",
        "srrrrrrrrrrs",
        "sryywwggyyrs",
        ".sdddddddds.",
        ".sdddddddds.",
        "..sddddddss.",
        "...ssssss...",
        "............",
        "............",
        "............",
    ], {"w": "#fff6f0", "s": "#c9c4d6", "r": "#e85d5d", "y": "#ffd478", "g": "#72c48c", "d": "#6e527a"})

    # 12. BTS purple heart (Ch 12)
    sprites["ch12"] = parse_sprite([
        "............",
        "..ppp..ppp..",
        ".plllpplllp.",
        "plwwlllllllp",
        "plwllllllllp",
        "pllllllllllp",
        ".pllllllllp.",
        "..pllllllp..",
        "...pllllp...",
        "....pllp....",
        ".....pp.....",
        "............",
    ], {"p": "#9c5ee8", "l": "#c796ff", "w": "#f6e8ff"})

    # 13. Sakura / maple blossom (Ch 13)
    sprites["ch13"] = parse_sprite([
        ".....pp.....",
        "....pllp....",
        ".pp.pllp.pp.",
        "pllp.yy.pllp",
        ".pllyyyyplp.",
        "..ppyyyypp..",
        "..p..yy..p..",
        ".plpp..pplp.",
        ".pllp..pllp.",
        "..pp....pp..",
        "............",
        "............",
    ], {"p": "#ff95b6", "l": "#ffd4e3", "y": "#ffe28a"})

    # 14. Rose-gold wax seal (Ch 14)
    sprites["ch14"] = parse_sprite([
        "...rrrrrr...",
        "..rppppppr..",
        ".rppppppppr.",
        "rppgpppgpppr",
        "rppgggggpppr",
        "rppgggggpppr",
        "rpppgggppppr",
        "rppppgpppppr",
        ".rppppppppr.",
        "..rppppppr..",
        "...rrrrrr...",
        "............",
    ], {"r": "#c95b7a", "p": "#f29ab2", "g": "#fff0cc"})

    # Bonus: Pixel teddy bear sticker (for drawing canvas!)
    sprites["teddy"] = parse_sprite([
        ".bb......bb.",
        "bppb....bppb",
        ".bbmbbbbmbb.",
        "..bmmmmmmb..",
        "..bmdwwdmb..",
        "..bmwwwwmb..",
        "..bmmddmmb..",
        "...bwwwwb...",
        "..bmwwwwmb..",
        "..bmmmmmmb..",
        "..bp.bb.pb..",
        "...b....b...",
    ], {"b": "#6e422e", "m": "#cf9062", "w": "#fce8d2", "p": "#f5aab9", "d": "#3a221c"})

    # Large 18x26 pixel BTS ARMY Bomb lightstick for Chapter 12!
    sprites["lightstick"] = parse_sprite([
        "........yy........",
        "......ggyygg......",
        ".....gppppppg.....",
        "....gpwwpppppg....",
        "...gpwllppppppg...",
        "..gpwwllpppppppg..",
        "..gpwwlppppppppg..",
        "..gplppprrpppppg..",
        "..gppppprrpppppg..",
        "..gppppppppppppg..",
        "...gppppppppppg...",
        "....gppppppppg....",
        ".....ggppppgg.....",
        "......dddddd......",
        "......dwwwwd......",
        "......dddddd......",
        "......dddddd......",
        "......ddrrdd......",
        "......dddddd......",
        "......dddddd......",
        "......dddddd......",
        "......dddddd......",
        "......dddddd......",
        ".......dddd.......",
        ".......d..d.......",
        "......dd..dd......",
    ], {
        "y": "#fff2a8",
        "g": "#8b4ce6",
        "p": "#c796ff",
        "l": "#e3c9ff",
        "w": "#ffffff",
        "r": "#ff7fa5",
        "d": "#2d1b46",
    })

    return sprites


def main():
    pack = build_pack()
    out_dir = os.path.dirname(os.path.abspath(__file__))
    js_path = os.path.join(out_dir, "stickers-data.js")
    with open(js_path, "w", encoding="utf-8") as f:
        f.write("// Generated by generate_stickers.py (cute pixel sticker pack + BTS lightstick)\n")
        f.write("window.PIXEL_STICKERS=" + json.dumps(pack, separators=(",", ":")) + ";\n")
    print(f"Wrote {js_path}: {len(pack)} sprites, {os.path.getsize(js_path)} bytes")


if __name__ == "__main__":
    main()
