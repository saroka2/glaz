"""Logo mark: provided iris + 3D chrome eyelids hugging the circle."""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1] / "public" / "images" / "brand"
EYE = Path(
  r"C:\Users\паха\.cursor\projects\c-Users-Desktop\assets\____________ChatGPT_4____._2026__.__19_36_28-ec5ec0ad-56f4-4b84-920c-b8db02b80f26.png"
)
OUT_MARK = ROOT / "logo-mark.png"
OUT_IRIS = ROOT / "logo-iris.png"
OUT_LOCKUP = ROOT / "logo-lockup.png"


def circular_eye(src: Image.Image, size: int) -> Image.Image:
  eye = src.convert("RGBA").resize((size, size), Image.Resampling.LANCZOS)
  mask = Image.new("L", (size, size), 0)
  ImageDraw.Draw(mask).ellipse((1, 1, size - 2, size - 2), fill=255)
  mask = mask.filter(ImageFilter.GaussianBlur(0.7))
  out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
  out.paste(eye, (0, 0))
  out.putalpha(mask)
  return out


def quad(p0: tuple[float, float], p1: tuple[float, float], p2: tuple[float, float], n: int = 64) -> list[tuple[float, float]]:
  pts = []
  for i in range(n + 1):
    t = i / n
    u = 1 - t
    x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0]
    y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]
    pts.append((x, y))
  return pts


def stroke_points(canvas: Image.Image, pts: list[tuple[float, float]], width: int, fill: tuple[int, int, int, int]) -> None:
  layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
  ImageDraw.Draw(layer).line(pts, fill=fill, width=width, joint="curve")
  canvas.alpha_composite(layer)


def chrome_frame(size: tuple[int, int], iris_r: int) -> Image.Image:
  w, h = size
  cx, cy = w / 2, h / 2 + 4
  canvas = Image.new("RGBA", (w, h), (0, 0, 0, 0))

  left = (cx - iris_r * 1.95, cy)
  right = (cx + iris_r * 1.95, cy)
  # Quadratic peak is halfway to the control; push control so lids wrap outside the iris
  top = (cx, cy - iris_r * 2.35)
  bot = (cx, cy + iris_r * 2.35)

  upper = quad(left, top, right)
  lower = quad(left, bot, right)

  # 3D metal: dark body, silver, highlight
  for pts in (upper, lower):
    stroke_points(canvas, pts, 22, (48, 54, 64, 255))
    stroke_points(canvas, pts, 14, (150, 158, 172, 255))
    stroke_points(canvas, [(x, y - 2) for x, y in pts], 6, (236, 240, 246, 255))
    stroke_points(canvas, [(x, y + 3) for x, y in pts], 3, (70, 76, 88, 180))

  # Circular bezel
  bezel_box = (cx - iris_r - 8, cy - iris_r - 8, cx + iris_r + 8, cy + iris_r + 8)
  layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
  d = ImageDraw.Draw(layer)
  d.ellipse(bezel_box, outline=(42, 48, 58, 255), width=16)
  d.ellipse(bezel_box, outline=(186, 194, 206, 255), width=9)
  d.ellipse(
    (bezel_box[0] + 3, bezel_box[1] + 2, bezel_box[2] - 3, bezel_box[3] - 4),
    outline=(248, 250, 252, 230),
    width=3,
  )
  canvas.alpha_composite(layer)

  d = ImageDraw.Draw(canvas)
  for ox in (-iris_r * 0.55, iris_r * 0.38):
    bx, by = cx + ox, cy - iris_r * 1.18
    d.ellipse((bx, by, bx + 32, by + 18), fill=(214, 220, 230, 255))
    d.ellipse((bx + 7, by + 2, bx + 20, by + 10), fill=(255, 255, 255, 255))

  return canvas.filter(ImageFilter.GaussianBlur(0.35))


def main() -> None:
  iris_d = 272
  iris_r = iris_d // 2
  w, h = int(iris_r * 4.2), int(iris_r * 3.05)
  frame = chrome_frame((w, h), iris_r)
  cx, cy = w // 2, h // 2 + 4
  eye = circular_eye(Image.open(EYE), iris_d)
  frame.paste(eye, (int(cx - iris_r), int(cy - iris_r)), eye)

  bg = Image.new("RGBA", (w, h), (0, 0, 0, 255))
  bg.alpha_composite(frame)
  bg.save(OUT_LOCKUP, "PNG")
  bg.save(OUT_MARK, "PNG")
  bg.save(OUT_IRIS, "PNG")
  print("wrote", OUT_MARK, bg.size)


if __name__ == "__main__":
  main()
