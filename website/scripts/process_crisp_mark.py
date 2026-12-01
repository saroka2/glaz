"""Convert generated crisp mark JPG → transparent PNG for favicon/fallback."""

from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter

AI = Path(r"C:\Users\паха\.cursor\projects\c-Users-Desktop\assets\logo-mark-crisp.jpg")
OUT = Path(r"c:\Users\паха\Desktop\точка взгляда\website\public\images\brand\logo-mark-transparent.png")


def main() -> None:
    img = Image.open(AI).convert("RGBA")
    px = img.load()
    w, h = img.size

    # Knock out near-black background
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            lum = (r + g + b) / 3
            if lum < 18:
                px[x, y] = (r, g, b, 0)
            elif lum < 40:
                px[x, y] = (r, g, b, int((lum - 18) / 22 * 255))

    # Tight square crop
    gray = img.convert("L")
    gp = gray.load()
    min_x, min_y, max_x, max_y = w, h, 0, 0
    for y in range(h):
        for x in range(w):
            if img.getpixel((x, y))[3] > 20 and gp[x, y] > 25:
                min_x = min(min_x, x)
                min_y = min(min_y, y)
                max_x = max(max_x, x)
                max_y = max(max_y, y)

    pad = 8
    tight = img.crop(
        (
            max(0, min_x - pad),
            max(0, min_y - pad),
            min(w, max_x + 1 + pad),
            min(h, max_y + 1 + pad),
        )
    )
    side = max(tight.width, tight.height)
    margin = int(side * 0.08)
    canvas = side + margin * 2
    out = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    out.paste(
        tight,
        ((canvas - tight.width) // 2, (canvas - tight.height) // 2),
        tight,
    )
    out = out.resize((768, 768), Image.Resampling.LANCZOS)
    out = ImageEnhance.Sharpness(out).enhance(1.25)
    out = out.filter(ImageFilter.UnsharpMask(radius=1.0, percent=120, threshold=2))
    out.save(OUT, "PNG", optimize=True)
    print(f"wrote {OUT} {out.size}")


if __name__ == "__main__":
    main()
