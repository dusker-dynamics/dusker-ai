"""Refresh only the brand lockup in the existing 1200x630 social card.

Run from any directory with Pillow and fontTools installed. The existing card's
headline, illustration, and footer are intentionally left untouched.
"""

from io import BytesIO
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont


WEB = Path(__file__).resolve().parents[1]
font_source = WEB / "app/fonts/GeistVF.woff"

font_data = BytesIO()
font = TTFont(font_source)
font.flavor = None
font.save(font_data)
font_data.seek(0)
wordmark_font = ImageFont.truetype(font_data, 32)
wordmark_font.set_variation_by_axes([500])

card = Image.open(WEB / "public/og-image.png").convert("RGB")
draw = ImageDraw.Draw(card)
background = card.getpixel((0, 0))
foreground = (36, 36, 34)
draw.rectangle((55, 45, 320, 96), fill=background)

source = Image.open(WEB / "public/brand/dusker-logo.png").convert("RGBA")
mark = source.crop(source.getbbox()).resize((26, 29), Image.Resampling.LANCZOS)
ink = Image.new("RGBA", mark.size, foreground)
ink.putalpha(mark.getchannel("A"))
card.paste(ink, (60, 56), ink)
draw.text((88, 82), "usker AI", font=wordmark_font, fill=foreground, anchor="ls")
card.save(WEB / "public/og-image.png", optimize=True)
