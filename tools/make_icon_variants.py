# Icon variants from Ray's fuel-gauge image (store/icon/gauge-source.webp, made with ChatGPT).
# The gauge's bezel is a circle (centre and radius measured from the image); everything outside it
# can be replaced, and the square can be cropped in. Output 1024x1024 RGB PNG (no alpha), App
# Store icon size, plus a mock search list at real size to judge them.
#   python tools/make_icon_variants.py
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import numpy as np, os
SRC = 'store/icon/gauge-source.webp'; OUT = 'store/icon'
CX, CY, R = 622, 602, 598          # bezel, in source pixels (fitted 2026-12-23), a little outside the rim
src = Image.open(SRC).convert('RGB')

def circle_mask(size, cx, cy, r, feather=6):
    m = Image.new('L', size, 0); ImageDraw.Draw(m).ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)
    return m.filter(ImageFilter.GaussianBlur(feather))

def grain(size, amount=10, seed=3):
    rng = np.random.default_rng(seed); n = rng.normal(0, amount, (size[1], size[0], 1))
    return n

def backdrop(kind, size):
    w, h = size; y = np.linspace(0, 1, h)[:, None]; x = np.linspace(0, 1, w)[None, :]
    if kind == 'dusk':   # the sky in the store screenshots: violet at the top, orange at the horizon
        top, mid, bot = np.array([58, 34, 92]), np.array([196, 74, 70]), np.array([255, 132, 36])
        t = y.repeat(w, 1)[..., None]
        c = np.where(t < 0.55, top + (mid - top) * (t / 0.55), mid + (bot - mid) * ((t - 0.55) / 0.45))
    elif kind == 'green':  # road-sign green, a little sun-faded at the top
        base = np.array([0, 103, 71]); t = y.repeat(w, 1)[..., None]
        c = base * (1.08 - 0.22 * t) + np.array([10, 12, 8]) * t
    else:
        raise ValueError(kind)
    c = c + grain(size, 7)
    return Image.fromarray(np.clip(c, 0, 255).astype('uint8'))

def variant(name, side_scale, center=(CX, CY), back=None):
    side = int(2 * R * side_scale); cx, cy = center
    box = (cx - side // 2, cy - side // 2, cx + side // 2, cy + side // 2)
    # pad the source if the crop runs past it
    pad = 400; big = Image.new('RGB', (src.width + 2 * pad, src.height + 2 * pad), (20, 14, 10)); big.paste(src, (pad, pad))
    crop = big.crop(tuple(v + pad for v in box))
    if back:
        bg = backdrop(back, crop.size)
        m = circle_mask(crop.size, CX - box[0], CY - box[1], R)
        crop = Image.composite(crop, bg, m)
    out = crop.resize((1024, 1024), Image.LANCZOS)
    out.save(os.path.join(OUT, f'icon-{name}.png')); return out

V = {
  'tight': variant('tight', 1.03),
  'dusk':  variant('dusk', 1.12, back='dusk'),
  'green': variant('green', 1.12, back='green'),
  'close': variant('close', 0.80, center=(560, 570)),
}
V['original'] = src.resize((1024, 1024), Image.LANCZOS)
V['current MILE 0'] = Image.open('assets/source/icon-mile-0.png').convert('RGB').resize((1024, 1024), Image.LANCZOS)

def rounded(im, size):
    im = im.resize((size, size), Image.LANCZOS)
    m = Image.new('L', (size * 4, size * 4), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, size * 4 - 1, size * 4 - 1), radius=int(size * 4 * 0.225), fill=255)
    m = m.resize((size, size), Image.LANCZOS); o = Image.new('RGBA', (size, size)); o.paste(im, (0, 0), m); return o

f1 = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 24); f2 = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 20)
order = ['tight', 'dusk', 'green', 'close', 'original', 'current MILE 0']
cols = []
for bg, fg, mut in [((255, 255, 255), (10, 10, 10), (120, 120, 128)), ((0, 0, 0), (245, 245, 245), (150, 150, 158))]:
    s = Image.new('RGBA', (700, 30 + len(order) * 150), bg + (255,)); d = ImageDraw.Draw(s)
    for i, k in enumerate(order):
        y = 25 + i * 150
        s.alpha_composite(rounded(V[k], 120), (25, y))       # search list size
        s.alpha_composite(rounded(V[k], 58), (170, y + 31))  # home screen / small size
        d.text((255, y + 34), k, fill=fg, font=f1); d.text((255, y + 68), 'Mile Marker: CYOA Text RPG', fill=mut, font=f2)
    cols.append(s.convert('RGB'))
sheet = Image.new('RGB', (1420, cols[0].height), (128, 128, 128)); sheet.paste(cols[0], (0, 0)); sheet.paste(cols[1], (720, 0))
sheet.save(os.path.join(OUT, 'icon-variants-mock.png')); print('ok', sheet.size)
