"""Generate the 1200x630 social card using the site's fonts and brand assets.

Requires Pillow and fontTools. Run from any working directory.
"""

from io import BytesIO
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

WEB = Path(__file__).resolve().parents[1]
SCALE = 2
BACKGROUND = (250, 250, 248)
FOREGROUND = (36, 36, 34)
MUTED = (102, 102, 98)


def font(name, size, weight=400):
    data = BytesIO()
    source = TTFont(WEB / f"app/fonts/{name}.woff")
    source.flavor = None
    source.save(data)
    data.seek(0)
    result = ImageFont.truetype(data, size * SCALE)
    result.set_variation_by_axes([weight])
    return result


card = Image.new("RGB", (1200 * SCALE, 630 * SCALE), BACKGROUND)
draw = ImageDraw.Draw(card)

# A restrained version of the site's coral/blue ambient field.
for y in range(0, 480, 4):
    for x in range(730, 1200, 4):
        blue = max(0, 1 - ((x - 1140) / 430) ** 2 - ((y - 90) / 360) ** 2)
        coral = max(0, 1 - ((x - 800) / 270) ** 2 - ((y - 220) / 250) ** 2)
        strength = max(blue * 0.16, coral * 0.1)
        hue = (57, 90, 201) if blue * 0.16 >= coral * 0.1 else (246, 108, 83)
        color = tuple(round(base * (1 - strength) + ink * strength) for base, ink in zip(BACKGROUND, hue))
        draw.ellipse((x * SCALE, y * SCALE, (x + 1) * SCALE, (y + 1) * SCALE), fill=color)

source_mark = Image.open(WEB / "public/brand/dusker-logo.png").convert("RGBA")
source_mark = source_mark.crop(source_mark.getbbox())


def mark(x, y, width, height):
    alpha = source_mark.resize((width * SCALE, height * SCALE), Image.Resampling.LANCZOS).getchannel("A")
    ink = Image.new("RGBA", alpha.size, FOREGROUND)
    ink.putalpha(alpha)
    card.paste(ink, (x * SCALE, y * SCALE), ink)


def text(x, y, content, face, color=FOREGROUND, anchor="lt"):
    draw.text((x * SCALE, y * SCALE), content, font=face, fill=color, anchor=anchor)


mark(60, 56, 26, 29)
text(88, 82, "usker AI", font("GeistVF", 32, 500), anchor="ls")
text(1140, 66, "THE EVIDENCE LAYER FOR ENTERPRISE AI", font("GeistMonoVF", 12), MUTED, "rt")

heading = font("GeistVF", 72, 500)
text(60, 192, "Agents, measured.", heading)
text(60, 275, "Data, verified.", heading)
text(60, 391, "Expert-verified data. Source-backed evaluations.", font("GeistVF", 23), MUTED)
text(60, 429, "Built for reliable enterprise AI.", font("GeistVF", 23), MUTED)
mark(944, 235, 150, 168)

draw.line((60 * SCALE, 551 * SCALE, 1140 * SCALE, 551 * SCALE), fill=(218, 218, 212), width=SCALE)
text(60, 578, "SWE-Bench  /  Terminal Bench v2  /  Terminal Bench v4", font("GeistMonoVF", 13), MUTED)
text(1140, 578, "dusker.ai", font("GeistMonoVF", 13), anchor="rt")

card.resize((1200, 630), Image.Resampling.LANCZOS).save(WEB / "public/og-image.png", optimize=True)
