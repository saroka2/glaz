"""Rebuild a crisp header mark from the compact brand crop."""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parents[1] / "public" / "images" / "brand"
COMPACT = ROOT / "logo-compact.png"
OUT = ROOT / "logo-mark-transparent.png"
OUT_LG = ROOT / "logo-mark-lg.png"


def punch_black(im: Image.Image) -> Image.Image:
  rgba = im.convert("RGBA")
  px = rgba.load()
  w, h = rgba.size
  for y in range(h):
    for x in range(w):
      r, g, b, _a = px[x, y]
      lum = (r + g + b) / 3
      # Keep chrome/iris; drop near-black void
      alpha = max(0.0, min(1.0, (lum - 8) / 22))
      px[x, y] = (r, g, b, int(alpha * 255))
  return rgba


def sharpen(im: Image.Image) -> Image.Image:
  im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=160, threshold=1))
  im = ImageEnhance.Contrast(im).enhance(1.12)
  im = ImageEnhance.Brightness(im).enhance(1.06)
  im = ImageEnhance.Sharpness(im).enhance(1.35)
  return im


def square_pad(im: Image.Image, pad_ratio: float = 0.05) -> Image.Image:
  w, h = im.size
  side = max(w, h)
  pad = int(side * pad_ratio)
  canvas = Image.new("RGBA", (side + pad * 2, side + pad * 2), (0, 0, 0, 0))
  canvas.paste(im, ((canvas.width - w) // 2, (canvas.height - h) // 2), im)
  return canvas


def main() -> None:
  src = Image.open(COMPACT).convert("RGBA")
  print("compact", src.size)

  # Left stacked lockup: take only the eye mark (top portion)
  # compact board is ~282x261 with mark+text; mark sits in upper half of left stack
  mark = src.crop((8, 8, 150, 150))
  mark = punch_black(mark)
  bbox = mark.getbbox()
  if bbox:
    mark = mark.crop(bbox)
  mark = square_pad(mark, 0.06)

  # Native-ish then retina master
  hi = mark.resize((1024, 1024), Image.Resampling.LANCZOS)
  hi = sharpen(hi)
  hi.save(OUT, "PNG", optimize=True)
  hi.save(OUT_LG, "PNG", optimize=True)
  print("wrote", OUT, hi.size)

  mid = mark.resize((512, 512), Image.Resampling.LANCZOS)
  mid = sharpen(mid)
  mid.save(ROOT / "logo-mark-native.png", "PNG", optimize=True)
  print("wrote native", mid.size)


if __name__ == "__main__":
  main()
