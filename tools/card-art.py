#!/usr/bin/env python3
"""Draw the two faces of the ID badge as textures for the 3D lanyard.

    /tmp/pixvenv/bin/python tools/card-art.py     # needs Pillow

Writes public/card/front.webp and public/card/back.webp at 1024 x 1440, the
1.6 : 2.25 aspect the Lanyard component's portrait card uses.

The card is seen at roughly a third of the texture's size in the hero, so the
design is built for that downscale: 3 px hairlines, type no smaller than 20 px,
barcode bars wide enough to survive it.

Front: a 64 px printed spine carrying the webbing, then a left-aligned editorial
grid — wordmark and issue line, a 440 x 750 photo block, the name column beside
it, and a foot that carries the serial, the code and the small print.

Back: a thinner 24 px continuation of the same spine, the magnetic stripe, the
return address, the holder record, a signature panel and the code.
"""
import pathlib
import random

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1024, 1440
M = 72  # margin

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / "public" / "card"
FONTS = HERE.parent / "node_modules" / "geist" / "dist" / "fonts"

PAPER = (247, 245, 239)
PAPER_2 = (238, 235, 227)
CHIP = (231, 227, 217)
INK = (23, 24, 27)
INK_2 = (95, 96, 89)
RULE = (220, 215, 204)
WEBBING = (200, 16, 46)
WHITE = (255, 255, 255)
SILHOUETTE = (207, 203, 194)


def font(family, weight, size):
    name = f"GeistMono-{weight}.ttf" if family == "mono" else f"Geist-{weight}.ttf"
    folder = "geist-mono" if family == "mono" else "geist-sans"
    return ImageFont.truetype(str(FONTS / folder / name), size)


def tracked(draw, xy, text, f, fill, tracking=0, center=True):
    widths = [draw.textlength(ch, font=f) for ch in text]
    total = sum(widths) + tracking * (len(text) - 1)
    x, y = xy
    if center:
        x -= total / 2
    for ch, w in zip(text, widths):
        draw.text((x, y), ch, font=f, fill=fill)
        x += w + tracking
    return total


def right(draw, xy_right, y, text, f, fill):
    x = xy_right - draw.textlength(text, font=f)
    draw.text((x, y), text, font=f, fill=fill)


def grain(img, strength=0.045):
    """A little paper tooth, so the card is not a flat vector fill."""
    noise = Image.effect_noise((W, H), 42).convert("L")
    noise = noise.filter(ImageFilter.GaussianBlur(0.6))
    layer = Image.new("RGB", (W, H), (128, 128, 128))
    layer.putalpha(noise.point(lambda v: int(abs(v - 128) * strength * 2)))
    img.paste(Image.blend(img, Image.merge("RGB", (noise, noise, noise)), 0.05).convert("RGB"), (0, 0))
    return img


def barcode(draw, box, seed=3):
    """Wide bars with real quiet zones: it has to read at a third of this size."""
    left, top, right, bottom = box
    draw.rectangle([left, top, right, bottom], fill=PAPER)
    rnd = random.Random(seed)
    x = left + 28
    while x < right - 28:
        width = rnd.choice([6, 6, 8, 10, 12])
        if x + width > right - 28:
            width = right - 28 - x
        if width <= 0:
            break
        draw.rectangle([x, top + 4, x + width, bottom - 4], fill=INK)
        x += width + rnd.choice([5, 6, 8, 10])


def weave_header(img, header_h):
    """A weave you can feel rather than see: 6% white over the webbing."""
    layer = Image.new("RGBA", (W, header_h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for x in range(-header_h, W + header_h, 26):
        d.line([(x, 0), (x + header_h, header_h)], fill=(255, 255, 255, 16), width=2)
    img.paste(Image.alpha_composite(img.crop((0, 0, W, header_h)).convert("RGBA"), layer).convert("RGB"), (0, 0))


def front():
    """Editorial badge: a red spine, a big left-set wordmark, an asymmetric
    photo block, and a data column — instead of everything centred."""
    img = Image.new("RGB", (W, H), PAPER)
    draw = ImageDraw.Draw(img)

    RAIL = 64
    # The weave is a pre-mixed colour drawn on the rail's own image: ImageDraw
    # does not blend alpha, and a masked paste was landing at full strength.
    rail = Image.new("RGB", (RAIL, H), WEBBING)
    rail_draw = ImageDraw.Draw(rail)
    for x in range(-H, RAIL + H, 26):
        rail_draw.line([(x, 0), (x + H, H)], fill=(206, 30, 58), width=2)
    img.paste(rail, (0, 0))
    draw.rectangle([RAIL, 0, RAIL + 3, H], fill=(168, 12, 38))

    left = RAIL + 40

    # Punched slot, centred on the card as the clip pulls from the middle.
    slot_w, slot_h = 168, 40
    draw.rounded_rectangle(
        [W / 2 - slot_w / 2, 40, W / 2 + slot_w / 2, 40 + slot_h],
        radius=slot_h / 2, fill=INK, outline=(214, 210, 200), width=2,
    )

    # Top block: wordmark left, issue stamp right.
    f_mark = font("mono", "SemiBold", 54)
    mark_w = tracked(draw, (left, 148), "YASUDA", f_mark, INK, tracking=9, center=False)
    tracked(draw, (left + mark_w + 6, 148), ".DEV", f_mark, WEBBING, tracking=9, center=False)
    right(draw, W - M, 160, "ISSUED 2026", font("mono", "Medium", 22), INK_2)
    draw.line([left, 250, W - M, 250], fill=RULE, width=3)

    # Photo block, tall and left.
    px0, py0, pw, ph = left, 300, 440, 750
    draw.rectangle([px0, py0, px0 + pw, py0 + ph], fill=PAPER_2, outline=RULE, width=3)
    cx, cy = px0 + pw / 2, py0 + 236
    draw.ellipse([cx - 92, cy - 92, cx + 92, cy + 92], fill=SILHOUETTE)
    draw.rounded_rectangle([cx - 168, cy + 100, cx + 168, py0 + ph - 96], radius=84, fill=SILHOUETTE)
    draw.text((px0 + 22, py0 + ph - 44), "PHOTO  440 x 750", font=font("mono", "Medium", 20), fill=(150, 146, 137))

    # Name column, right of the photo.
    col = px0 + pw + 60
    draw.rectangle([col, 336, col + 64, 342], fill=WEBBING)
    tracked(draw, (col, 372), "Your Name", font("sans", "SemiBold", 74), INK, tracking=-1, center=False)
    draw.text((col, 480), "Fullstack Developer", font=font("mono", "Medium", 28), fill=INK_2)

    rows = [("SERIAL", "0001"), ("ISSUED", "2026"), ("MAIL", "you@example.com")]
    y = 616
    for label, value in rows:
        draw.text((col, y), label, font=font("mono", "Medium", 20), fill=INK_2)
        right(draw, W - M, y - 4, value, font("mono", "SemiBold", 26), INK)
        y += 58
        draw.line([col, y - 16, W - M, y - 16], fill=RULE, width=2)

    # Foot: serial row, barcode, brand line.
    draw.line([left, 1088, W - M, 1088], fill=RULE, width=3)
    draw.text((left, 1114), "ID No. 0001", font=font("mono", "Medium", 26), fill=INK_2)
    right(draw, W - M, 1114, "0001 · YASUDA.DEV", font("mono", "Medium", 24), INK_2)

    barcode(draw, (left, 1170, W - M, 1290), seed=3)

    draw.line([left, 1320, W - M, 1320], fill=RULE, width=2)
    draw.text((left, 1336), "PROPERTY OF THE HOLDER", font=font("mono", "Medium", 18), fill=INK_2)
    right(draw, W - M, 1336, "REV 01", font("mono", "Medium", 18), INK_2)
    return grain(img)


def back():
    """The printed side: a thin continuation of the spine, a magnetic stripe,
    the return address, the holder record, a signature panel and the code."""
    img = Image.new("RGB", (W, H), PAPER)
    draw = ImageDraw.Draw(img)

    # The spine continues, thinner: the print wraps the edge.
    thin = 24
    rail = Image.new("RGB", (thin, H), WEBBING)
    rail_draw = ImageDraw.Draw(rail)
    for x in range(-H, thin + H, 26):
        rail_draw.line([(x, 0), (x + H, H)], fill=(206, 30, 58), width=2)
    img.paste(rail, (0, 0))
    draw.rectangle([thin, 0, thin + 3, H], fill=(168, 12, 38))

    left = 104

    # Magnetic stripe, with the embossed line a real one has.
    draw.rectangle([thin + 3, 0, W, 132], fill=INK)
    draw.line([thin + 3, 104, W, 104], fill=(60, 62, 68), width=3)

    draw.rectangle([left, 206, left + 96, 212], fill=WEBBING)
    draw.text((left, 248), "If found, return to", font=font("mono", "Medium", 26), fill=INK_2)
    draw.text((left, 292), "you@example.com", font=font("mono", "SemiBold", 36), fill=INK)

    rows = [("Holder", "Your Name"), ("Role", "Fullstack Developer"), ("Issued", "2026"), ("Serial", "0001")]
    y = 436
    for name, value in rows:
        draw.text((left, y), name, font=font("mono", "Medium", 24), fill=INK_2)
        right(draw, W - M, y - 2, value, font("mono", "SemiBold", 28), INK)
        y += 76
        draw.line([left, y - 24, W - M, y - 24], fill=RULE, width=2)

    fine = [
        "This card stays with the holder named above.",
        "It carries no data; the code below is decorative.",
        "Reach out before turning up at the door.",
    ]
    for i, line in enumerate(fine):
        draw.text((left, 800 + i * 40), line, font=font("mono", "Regular", 22), fill=INK_2)

    # Signature panel, the one thing a real badge back always has.
    panel_y = 960
    draw.rounded_rectangle([left, panel_y, W - M, panel_y + 132], radius=8, fill=PAPER_2, outline=(214, 209, 197), width=3)
    draw.line([left + 28, panel_y + 84, W - M - 28, panel_y + 84], fill=(206, 201, 189), width=2)
    draw.text((left + 28, panel_y + 96), "authorised signature", font=font("mono", "Medium", 20), fill=INK_2)

    barcode(draw, (left, 1180, W - M, 1268), seed=5)
    tracked(draw, (W / 2 + 12, 1300), "0001  ·  YASUDA.DEV", font("mono", "Medium", 22), INK_2, tracking=4)
    return grain(img)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    front().save(OUT / "front.webp", quality=92, method=6)
    back().save(OUT / "back.webp", quality=92, method=6)
    for name in ("front.webp", "back.webp"):
        print(name, (OUT / name).stat().st_size, "bytes")
