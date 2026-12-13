"""Builds assets/package/lid-top.jpg: the printed product image on the box lid.
The user's iPod hardware PNG + an iPod-style split-screen LCD (menu left, Snow on Fifth Avenue right),
then a light print simulation (ink spread, lifted blacks, grain, paper) so it reads as printed, not pasted."""
import cairocffi as cairo, numpy as np, cv2
from PIL import Image

import os
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + '/'
HW = Image.open(P + 'assets/hardware/ipod-classic-silver.png').convert('RGBA')   # 868x1426
COVER = Image.open(P + 'assets/covers/snow-on-fifth-avenue.png').convert('RGB')

# ── LCD (same window as the player's Version B: left 9.56cqw, top 10.48cqw, 80.76 x 60.25cqw)
S = 2  # supersample the LCD for crisp type
hw_w, hw_h = HW.size
lx, ly = round(.0956 * hw_w), round(.1048 * hw_w)
lw, lh = round(.8076 * hw_w), round(.6025 * hw_w)
W, H = lw * S, lh * S

surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
c = cairo.Context(surf)
c.set_source_rgb(1, 1, 1); c.paint()

split = round(W * .505)
bar = round(H * .095)
# right pane: cover, cropped to the pane, child + Empire State both kept
pw, ph = W - split, H
cw = round(COVER.width * pw / ph)
x0 = 175
art = COVER.crop((x0, 0, x0 + cw, COVER.height)).resize((pw, ph), Image.LANCZOS)
a = np.array(art.convert('RGBA'))
a = a[:, :, [2, 1, 0, 3]].copy()  # RGBA -> BGRA (cairo)
art_s = cairo.ImageSurface.create_for_data(bytearray(a.tobytes()), cairo.FORMAT_ARGB32, pw, ph, pw * 4)
c.set_source_surface(art_s, split, 0); c.paint()
# soft shadow cast by the menu pane onto the art
g = cairo.LinearGradient(split, 0, split + 22 * S, 0)
g.add_color_stop_rgba(0, 0, 0, 0, .35); g.add_color_stop_rgba(1, 0, 0, 0, 0)
c.set_source(g); c.rectangle(split, 0, 22 * S, H); c.fill()

# left pane: header bar
g = cairo.LinearGradient(0, 0, 0, bar)
g.add_color_stop_rgb(0, .97, .98, .99); g.add_color_stop_rgb(1, .84, .87, .90)
c.set_source(g); c.rectangle(0, 0, split, bar); c.fill()
c.set_source_rgb(.62, .66, .70); c.rectangle(0, bar - S, split, S); c.fill()
c.select_font_face('Source Sans 3', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
c.set_font_size(bar * .62)
c.set_source_rgb(.1, .1, .1); c.move_to(10 * S, bar * .74); c.show_text('iPod')
# battery
bx, by, bw, bh = split - 30 * S, bar * .3, 20 * S, bar * .42
c.set_source_rgb(.42, .45, .48); c.set_line_width(1.6 * S)
c.rectangle(bx, by, bw, bh); c.stroke()
c.rectangle(bx + bw, by + bh * .3, 2 * S, bh * .4); c.fill()
c.set_source_rgb(.30, .72, .16); c.rectangle(bx + 2 * S, by + 2 * S, bw - 4 * S, bh - 4 * S); c.fill()

items = ['Music', 'Videos', 'Photos', 'Podcasts', 'Extras', 'Settings', 'Shuffle Songs', 'Now Playing']
row = (H - bar) / len(items)
c.set_font_size(row * .56)
for i, t in enumerate(items):
    y = bar + i * row
    if i == 0:
        g = cairo.LinearGradient(0, y, 0, y + row)
        g.add_color_stop_rgb(0, .44, .70, .93); g.add_color_stop_rgb(1, .18, .50, .83)
        c.set_source(g); c.rectangle(0, y, split, row); c.fill()
        c.set_source_rgb(1, 1, 1)
        c.move_to(split - 16 * S, y + row * .70); c.show_text('›')
    else:
        c.set_source_rgb(.08, .08, .08)
    c.move_to(9 * S, y + row * .70); c.show_text(t)

surf.flush()
lcd = np.ndarray((H, W, 4), np.uint8, surf.get_data())[:, :, [2, 1, 0]].copy()
lcd = cv2.resize(lcd, (lw, lh), interpolation=cv2.INTER_AREA)

# glass reflection, like the photographed box
yy, xx = np.mgrid[0:lh, 0:lw]
refl = ((xx * .55 + yy) < lh * .62).astype(np.float32) * .07
lcd = np.clip(lcd.astype(np.float32) + 255 * refl[..., None], 0, 255).astype(np.uint8)

# ── composite onto hardware
hw = np.array(HW).astype(np.float32)
rgb, alpha = hw[..., :3], hw[..., 3:] / 255
rgb[ly:ly + lh, lx:lx + lw] = lcd  # the PNG's LCD window is see-through; fill it
alpha[ly:ly + lh, lx:lx + lw] = 1
# keep the PNG's own black bezel edge visible by only filling inside it
pod = (rgb, alpha)

# ── place on the lid (portrait: short side horizontal). Box top 96 x 150 → 960 x 1500 px
TW, TH = 960, 1500
paper = np.full((TH, TW, 3), 252, np.float32)
scale = TW * .78 / hw_w
pw2, ph2 = round(hw_w * scale), round(hw_h * scale)
rs = cv2.resize(rgb, (pw2, ph2), interpolation=cv2.INTER_AREA)
ra = cv2.resize(alpha, (pw2, ph2), interpolation=cv2.INTER_AREA)[..., None]
ox, oy = (TW - pw2) // 2, (TH - ph2) // 2
region = paper[oy:oy + ph2, ox:ox + pw2]
paper[oy:oy + ph2, ox:ox + pw2] = rs * ra + region * (1 - ra)

# ── print simulation
img = paper
img = cv2.GaussianBlur(img, (0, 0), .7)                       # ink spread
img = 18 + img * (234 / 255)                                    # inks never reach pure black on matte stock
img = (img - 128) * .96 + 128                                   # slightly lower contrast than a screen
img[..., 2] *= 1.006; img[..., 0] *= .994                       # faint warm cast of coated paper
rng = np.random.default_rng(7)
grain = rng.normal(0, 2.4, (TH, TW, 1)).astype(np.float32)
fib = cv2.GaussianBlur(rng.normal(0, 6, (TH, TW)).astype(np.float32), (0, 0), 1.6)[..., None]
img = img + grain + fib * .35
img = np.clip(img, 0, 255).astype(np.uint8)
Image.fromarray(img).save(P + 'assets/package/lid-top.jpg', quality=88, progressive=True)
print('lid', img.shape, (ox, oy, pw2, ph2))
