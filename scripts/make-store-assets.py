#!/usr/bin/env python3
"""Builds all app icons and splash screens from icons/icon-512.png (run: npm run assets). Needs Pillow."""
import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
BG = (20, 21, 26)
src = Image.open(os.path.join(ROOT, 'icons/icon-512.png')).convert('RGB')
res = os.path.join(ROOT, 'android/app/src/main/res')

def on_canvas(size, scale):
    c = Image.new('RGB', (size, size), BG)
    s = int(size * scale)
    c.paste(src.resize((s, s), Image.LANCZOS), ((size - s) // 2, (size - s) // 2))
    return c

# Android launcher icons. Adaptive foreground is 108dp with a 66% safe zone: the icon square is shrunk to 81%.
for d, px in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
    legacy = src.resize((px, px), Image.LANCZOS)
    legacy.save(f'{res}/mipmap-{d}/ic_launcher.png')
    legacy.save(f'{res}/mipmap-{d}/ic_launcher_round.png')
    on_canvas(px * 108 // 48, 0.81).save(f'{res}/mipmap-{d}/ic_launcher_foreground.png')
open(f'{res}/values/ic_launcher_background.xml', 'w').write(
    '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#14151A</color>\n</resources>\n')

# Android splash (centered icon on the app background), all densities
for root, dirs, files in os.walk(res):
    if 'splash.png' in files:
        p = os.path.join(root, 'splash.png')
        w, h = Image.open(p).size
        c = Image.new('RGB', (w, h), BG)
        s = int(min(w, h) * 0.38)
        c.paste(src.resize((s, s), Image.LANCZOS), ((w - s) // 2, (h - s) // 2))
        c.save(p)

# iOS: 1024 icon (no transparency, as the App Store requires) and splash
ios = os.path.join(ROOT, 'ios/App/App/Assets.xcassets')
src.resize((1024, 1024), Image.LANCZOS).save(f'{ios}/AppIcon.appiconset/AppIcon-512@2x.png')
sp = Image.new('RGB', (2732, 2732), BG)
s = 1000
sp.paste(src.resize((s, s), Image.LANCZOS), ((2732 - s) // 2, (2732 - s) // 2))
for n in ('splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png'):
    sp.save(f'{ios}/Splash.imageset/{n}')
print('done')
