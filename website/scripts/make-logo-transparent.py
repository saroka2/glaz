"""Remove white square behind brand circle; write transparent PNGs."""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
BRAND = ROOT / "public" / "images" / "brand"
USER_SRC = Path(
    r"C:\Users\паха\.cursor\projects\c-Users-Desktop-tochka-website"
    r"\assets\1232-bbc226d6-67d2-49c8-aa39-0d6e9faa7fb0.png"
)


def crop_to_content(im: Image.Image, pad: int = 4) -> Image.Image:
    bbox = im.getbbox()
    if not bbox:
        return im
    x0, y0, x1, y1 = bbox
    x0 = max(0, x0 - pad)
    y0 = max(0, y0 - pad)
    x1 = min(im.width, x1 + pad)
    y1 = min(im.height, y1 + pad)
    return im.crop((x0, y0, x1, y1))


def to_square(im: Image.Image) -> Image.Image:
    side = max(im.size)
    square = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    square.paste(
        im,
        ((side - im.width) // 2, (side - im.height) // 2),
        im,
    )
    return square


def remove_white_square(im: Image.Image, feather: float = 1.5) -> Image.Image:
    im = im.convert("RGBA")
    w, h = im.size
    pix = im.load()

    xs: list[int] = []
    ys: list[int] = []
    for y in range(h):
        for x in range(w):
            r, g, b, a = pix[x, y]
            if a < 8:
                continue
            if r >= 245 and g >= 245 and b >= 245:
                continue
            mx, mn = max(r, g, b), min(r, g, b)
            if mx >= 235 and (mx - mn) <= 12:
                continue
            xs.append(x)
            ys.append(y)
    if not xs:
        raise SystemExit("no content found")

    minx, maxx = min(xs), max(xs)
    miny, maxy = min(ys), max(ys)
    cx = (minx + maxx) / 2
    cy = (miny + maxy) / 2
    radius = max(maxx - minx, maxy - miny) / 2 * 1.02
    print(f"  content center=({cx:.1f},{cy:.1f}) r={radius:.1f}")

    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    op = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = pix[x, y]
            dist = math.hypot(x - cx, y - cy)
            if dist > radius + feather:
                continue
            mx, mn = max(r, g, b), min(r, g, b)
            is_bg = (r >= 242 and g >= 242 and b >= 242) or (
                mx >= 235 and (mx - mn) <= 10 and dist > radius * 0.92
            )
            if is_bg and dist > radius * 0.88:
                continue
            if is_bg and dist > radius * 0.75 and mx >= 250:
                continue
            if r >= 250 and g >= 250 and b >= 250 and dist > radius * 0.7:
                continue
            edge = 1.0
            if dist > radius:
                edge = max(0.0, 1.0 - (dist - radius) / feather)
            na = int(a * edge)
            if na <= 0:
                continue
            op[x, y] = (r, g, b, na)
    return out


def fix_lockup(path: Path) -> None:
    print("Fixing logo-lockup.png…")
    lock = Image.open(path).convert("RGBA")
    lp = lock.load()
    w, h = lock.size

    xs: list[int] = []
    ys: list[int] = []
    for y in range(h):
        for x in range(min(520, w)):
            r, g, b, a = lp[x, y]
            if a < 20:
                continue
            mx, mn = max(r, g, b), min(r, g, b)
            if r >= 245 and g >= 245 and b >= 245:
                continue
            if mx >= 235 and (mx - mn) <= 12:
                continue
            if (mx - mn) > 25 or (b > 80 and r < 200):
                xs.append(x)
                ys.append(y)

    if not xs:
        print("  skip: no iris content detected")
        return

    cx = sum(xs) / len(xs)
    cy = sum(ys) / len(ys)
    rad = max(math.hypot(x - cx, y - cy) for x, y in zip(xs, ys))
    rad = min(rad * 1.04, min(cx, cy, w - cx, h - cy))
    print(f"  lockup iris center=({cx:.1f},{cy:.1f}) r={rad:.1f}")

    cleared = 0
    for y in range(h):
        for x in range(min(560, w)):
            r, g, b, a = lp[x, y]
            if a < 8:
                continue
            dist = math.hypot(x - cx, y - cy)
            mx, mn = max(r, g, b), min(r, g, b)
            is_white = (r >= 240 and g >= 240 and b >= 240) or (
                mx >= 230 and (mx - mn) <= 14
            )
            if is_white and dist > rad * 0.98:
                lp[x, y] = (0, 0, 0, 0)
                cleared += 1
            elif is_white and dist > rad * 0.9 and mx >= 248:
                lp[x, y] = (0, 0, 0, 0)
                cleared += 1
    print("  cleared white pixels", cleared)
    lock.save(path, "PNG", optimize=True)
    print("Wrote", path, path.stat().st_size)


def main() -> None:
    print("Building circle from user source…")
    user = Image.open(USER_SRC).convert("RGBA")
    user_clean = crop_to_content(user, pad=2)
    square = to_square(user_clean)
    final_circle = square.resize((1024, 1024), Image.Resampling.LANCZOS)
    assert final_circle.getpixel((0, 0))[3] == 0
    assert final_circle.getpixel((1023, 1023))[3] == 0

    out_circle = BRAND / "logo-circle.png"
    out_mark = BRAND / "logo-mark-transparent.png"
    final_circle.save(out_circle, "PNG", optimize=True)
    final_circle.save(out_mark, "PNG", optimize=True)
    print("Wrote", out_circle, out_circle.stat().st_size)
    print("Wrote", out_mark, out_mark.stat().st_size)

    # Also scrub any remaining white from old circle as sanity alternate
    print("Scrubbing white from previous logo-circle backup path…")
    # already overwritten; scrub lockup instead
    fix_lockup(BRAND / "logo-lockup.png")


if __name__ == "__main__":
    main()
