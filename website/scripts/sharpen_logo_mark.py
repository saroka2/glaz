"""Crop the largest original mark from the brand board into a crisp transparent PNG."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
BRAND = ROOT / "public" / "images" / "brand"
SRC = BRAND / "logo-source.jfif"
OUT = BRAND / "logo-mark-transparent.png"
OUT_DEBUG = BRAND / "_debug-mark-crop.png"


def content_bbox(img: Image.Image, cutoff: int = 32) -> tuple[int, int, int, int]:
    gray = img.convert("L")
    px = gray.load()
    w, h = gray.size
    min_x, min_y, max_x, max_y = w, h, 0, 0
    found = False
    for y in range(h):
        for x in range(w):
            if px[x, y] > cutoff:
                found = True
                min_x = min(min_x, x)
                min_y = min(min_y, y)
                max_x = max(max_x, x)
                max_y = max(max_y, y)
    if not found:
        raise RuntimeError("No content found in crop")
    return min_x, min_y, max_x + 1, max_y + 1


def knock_out_black(img: Image.Image, hard: int = 18, soft: int = 48) -> Image.Image:
    rgba = img.convert("RGBA")
    px = rgba.load()
    w, h = rgba.size
    for y in range(h):
        for x in range(w):
            r, g, b, _ = px[x, y]
            lum = (r + g + b) / 3
            if lum <= hard:
                px[x, y] = (r, g, b, 0)
            elif lum < soft:
                a = int(round((lum - hard) / (soft - hard) * 255))
                px[x, y] = (r, g, b, a)
    return rgba


def square_pad(rgba: Image.Image, pad_ratio: float = 0.1) -> Image.Image:
    x0, y0, x1, y1 = content_bbox(rgba.convert("RGB"), cutoff=20)
    # Slight inset so soft alpha fringe remains
    pad_in = 2
    tight = rgba.crop(
        (
            max(0, x0 - pad_in),
            max(0, y0 - pad_in),
            min(rgba.width, x1 + pad_in),
            min(rgba.height, y1 + pad_in),
        )
    )
    side = max(tight.width, tight.height)
    pad = max(8, int(side * pad_ratio))
    canvas = side + pad * 2
    out = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    out.paste(tight, ((canvas - tight.width) // 2, (canvas - tight.height) // 2), tight)
    return out


def main() -> None:
    board = Image.open(SRC).convert("RGB")
    w, h = board.size
    print(f"board {w}x{h}")

    # Upper-center primary mark — largest rendering on the identity sheet
    crops = {
        "top": (int(w * 0.32), int(h * 0.06), int(w * 0.68), int(h * 0.45)),
        # Compact mark is 2nd cell in the 5-up bottom row
        "compact": (int(w * 0.20), int(h * 0.64), int(w * 0.40), int(h * 0.92)),
    }

    best_name = ""
    best: Image.Image | None = None
    best_area = -1
    for name, box in crops.items():
        region = board.crop(box)
        x0, y0, x1, y1 = content_bbox(region)
        tight = region.crop((x0, y0, x1, y1))
        area = tight.width * tight.height
        print(f"{name}: {tight.size} area={area}")
        region.save(BRAND / f"_debug-{name}.png")
        if area > best_area:
            best_area = area
            best_name = name
            best = tight

    assert best is not None
    print(f"using {best_name}")
    best.save(OUT_DEBUG)

    rgba = knock_out_black(best)
    mark = square_pad(rgba, pad_ratio=0.09)

    # Upscale once with Lanczos, then gentle clarity
    target = 768
    hi = mark.resize((target, target), Image.Resampling.LANCZOS)
    hi = ImageEnhance.Contrast(hi).enhance(1.08)
    hi = ImageEnhance.Sharpness(hi).enhance(1.35)
    hi = hi.filter(ImageFilter.UnsharpMask(radius=1.4, percent=145, threshold=1))
    hi.save(OUT, "PNG", optimize=True)
    print(f"wrote {OUT} {hi.size}")


if __name__ == "__main__":
    main()
