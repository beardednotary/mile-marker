# The launch screen: the fuel gauge from the icon, on the icon's own dusk gradient run the full
# height of the screen (violet at the top, orange at the bottom). Same parts as the Dusk icon
# (tools/make_icon_variants.py): the gauge cut from store/icon/gauge-source.webp by the measured
# bezel circle, on the same three colour stops.
#
# Writes every native launch image in place (iOS Splash.imageset, Android drawable*/splash.png,
# light and dark alike: dusk is dusk in either mode), assets/splash*.png for @capacitor/assets,
# and art/launch-dusk.jpg, the web view's first frame (STUDIO in the game), which has to match
# the native image exactly: both are drawn "cover", centred.
#   python tools/make_launch.py
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, glob, os

SRC = 'store/icon/gauge-source.webp'
CX, CY, R = 622, 602, 598            # the bezel in source pixels, as in make_icon_variants.py
SIDE = 2732                          # the square every launch image is cut from
GAUGE = 660                          # gauge diameter on that square (the old splash's was ~571)
TOP, MID, BOT = np.array([58, 34, 92]), np.array([196, 74, 70]), np.array([255, 132, 36])

def dusk(w, h):
    t = np.linspace(0, 1, h)[:, None, None].repeat(w, 1)
    c = np.where(t < 0.55, TOP + (MID - TOP) * (t / 0.55), MID + (BOT - MID) * ((t - 0.55) / 0.45))
    # a 4x4 ordered dither instead of the icon's grain: no banding, and the PNG stays small
    bayer = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - 0.47
    c = c + np.tile(bayer, (h // 4 + 1, w // 4 + 1))[:h, :w, None]
    return Image.fromarray(np.clip(np.floor(c + 0.5), 0, 255).astype('uint8'))

def square():
    src = Image.open(SRC).convert('RGB')
    s = GAUGE / (2 * R)
    g = src.resize((round(src.width * s), round(src.height * s)), Image.LANCZOS)
    gx, gy = round(CX * s), round(CY * s)
    m = Image.new('L', g.size, 0)
    ImageDraw.Draw(m).ellipse((gx - GAUGE / 2, gy - GAUGE / 2, gx + GAUGE / 2, gy + GAUGE / 2), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(6 * s))   # the icon's 6 source-pixel feather, at this scale
    out = dusk(SIDE, SIDE)
    out.paste(g, (SIDE // 2 - gx, SIDE // 2 - gy), m)
    return out

def cover(img, w, h):
    s = max(w / img.width, h / img.height)
    big = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    x, y = (big.width - w) // 2, (big.height - h) // 2
    return big.crop((x, y, x + w, y + h))

sq = square()
for f in ['assets/splash.png', 'assets/splash-dark.png'] + glob.glob('ios/App/App/Assets.xcassets/Splash.imageset/*.png'):
    sq.save(f, optimize=True)
for f in glob.glob('android/app/src/main/res/drawable*/splash.png'):
    w, h = Image.open(f).size
    cover(sq, w, h).save(f, optimize=True)
os.makedirs('art', exist_ok=True)
sq.resize((2048, 2048), Image.LANCZOS).save('art/launch-dusk.jpg', quality=90, optimize=True, progressive=True)
print('ok', os.path.getsize('assets/splash.png'), 'bytes a square;', os.path.getsize('art/launch-dusk.jpg'), 'bytes the web copy')
