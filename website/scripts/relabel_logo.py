"""Replace lockup words ТОЧКА/ВЗГЛЯДА with ТВОЙ/ВЗГЛЯД without covering the iris."""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

SRC = Path(__file__).resolve().parents[1] / "public" / "images" / "brand" / "logo-lockup.png"


def load_font(size: int) -> ImageFont.FreeTypeFont:
  for path in (
    "C:/Windows/Fonts/timesbd.ttf",
    "C:/Windows/Fonts/georgiab.ttf",
    "C:/Windows/Fonts/georgia.ttf",
    "C:/Windows/Fonts/times.ttf",
  ):
    p = Path(path)
    if p.exists():
      return ImageFont.truetype(str(p), size=size)
  return ImageFont.load_default()


def erase_letters(im: Image.Image) -> None:
  w, h = im.size
  cx, cy, r = w / 2, h / 2 - 6, h * 0.42
  px = im.load()
  for y in range(h):
    for x in range(w):
      dx, dy = x - cx, y - cy
      if dx * dx + dy * dy <= r * r:
        continue
      r0, g0, b0, a = px[x, y]
      lum = (r0 + g0 + b0) / 3
      # Kill metallic letter pixels on black, keep faint lids
      if lum > 28 and y > h * 0.22 and y < h * 0.78:
        if x < w * 0.36 or x > w * 0.64:
          px[x, y] = (0, 0, 0, 255)


def paint_word(
  canvas: Image.Image,
  word: str,
  center_x: float,
  baseline_y: float,
  font: ImageFont.FreeTypeFont,
) -> None:
  draw = ImageDraw.Draw(canvas)
  bbox = draw.textbbox((0, 0), word, font=font)
  tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
  x = center_x - tw / 2 - bbox[0]
  y = baseline_y - th / 2 - bbox[1]

  glow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
  ImageDraw.Draw(glow).text((x, y), word, font=font, fill=(200, 210, 230, 80))
  canvas.alpha_composite(glow.filter(ImageFilter.GaussianBlur(5)))

  outline = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
  od = ImageDraw.Draw(outline)
  for dx, dy in ((-2, 0), (2, 0), (0, -2), (0, 2), (-1, -1), (1, -1), (-1, 1), (1, 1), (-2, -1), (2, 1)):
    od.text((x + dx, y + dy), word, font=font, fill=(6, 8, 12, 230))
  canvas.alpha_composite(outline)

  ImageDraw.Draw(canvas).text((x, y), word, font=font, fill=(236, 240, 246, 255))
  ImageDraw.Draw(canvas).text((x, y - 1), word, font=font, fill=(255, 255, 255, 55))


def main() -> None:
  im = Image.open(SRC).convert("RGBA")
  erase_letters(im)
  w, h = im.size
  font = load_font(int(h * 0.26))
  paint_word(im, "ТВОЙ", w * 0.175, h * 0.53, font)
  paint_word(im, "ВЗГЛЯД", w * 0.825, h * 0.53, font)
  im.save(SRC, "PNG")
  print("updated", SRC)


if __name__ == "__main__":
  main()
