"""낱말 그림판의 모든 그림을 배경 없이 오려 낸다(동화와 수업 무대): preview/assets/story/<낱말>.webp
저장소 루트에서: python tools/story-cutouts.py"""
import re
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
from scipy.spatial import ConvexHull

src = Path('preview/app.js').read_text('utf8')
PALE = {'cloud', 'moon', 'egg', 'milk'}     # 바탕과 색이 비슷해 그림자를 가려낼 수 없는 그림
GREY = {'mouse', 'robot', 'spoon', 'sock'}  # 그림자와 같은 회색 그림
# 흰색이 없는 그림: 다리나 손잡이 사이에 갇힌 바탕까지 지운다
COLOURED = set('ant apple banana chair cup flower star sun duck tree leaf grape carrot corn cheese umbrella door pants snail'.split())
ids = re.search(r'PREMIUM_WORDS="([^"]+)"', src).group(1).split()
out = Path('preview/assets/story'); out.mkdir(exist_ok=True)
for i, word in enumerate(ids):
    sheet = Image.open(f'preview/assets/word-sheet-{i // 16 + 1}.webp').convert('RGB')
    x, y = i % 4 * 256, i % 16 // 4 * 256
    cell = sheet.crop((x, y, x + 256, y + 256))
    a = np.asarray(cell).astype(float)
    bg = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3)]), axis=0)
    dist = np.abs(a - bg).max(axis=2)
    # 바탕과 이어진 곳만 지운다: 흰 우유나 달 안쪽은 남는다
    def outside(mask):
        label, _ = ndimage.label(mask)
        edge = set(np.concatenate([label[0], label[-1], label[:, 0], label[:, -1]])) - {0}
        return np.isin(label, list(edge))
    pale = word in PALE
    solid = ~outside(dist < (5 if pale else 13))
    # 그림 아래 옅은 회색 그림자는 흰 테두리로 남기지 않고 반투명한 그림자로 바꾼다
    drop = bg - a
    grey = (drop.max(axis=2) - drop.min(axis=2) < 27) & (a.min(axis=2) > (212 if word in GREY else 178))
    grey[:140] = False
    if word in ('moon', 'egg'):
        grey = (drop.max(axis=2) - drop.min(axis=2) < 10)
        grey[:176] = False
    if word == 'cloud':                                # 윗부분이 바탕과 거의 같은 흰색
        solid = ndimage.binary_fill_holes(ndimage.binary_closing(np.pad(solid, 40), iterations=30))[40:-40, 40:-40]
    shadow = np.zeros_like(solid) if word == 'cloud' else outside(~solid | grey) & solid
    body = ndimage.binary_opening(solid & ~shadow, iterations=1)
    if word in COLOURED:
        pale_px = (a.max(axis=2) - a.min(axis=2) < 48) & (a.min(axis=2) > 140)
        pale_px[:115 if word == 'cup' else 0] = False
        shadow |= pale_px & body & (drop.min(axis=2) > 4)
        body &= ~pale_px
    if word == 'ball':                                 # 바닥의 흰 자국을 빼고 둥근 공만 남긴다
        ys, xs = np.nonzero(body & (a.max(axis=2) - a.min(axis=2) > 70))
        cy, cx, r = (ys.min() + ys.max()) / 2, (xs.min() + xs.max()) / 2, (xs.max() - xs.min()) / 2
        yy, xx = np.mgrid[:256, :256]
        body &= np.hypot(yy - cy, xx - cx) < r + 1
    if word == 'spoon':                                # 은색 손잡이만 남기고 흰 자국은 뺀다
        body = ndimage.binary_fill_holes(ndimage.binary_closing(a.min(axis=2) < 212, iterations=2)) & solid
        body = ndimage.binary_opening(body, iterations=1)
        shadow = np.zeros_like(body)
    if word == 'milk':                                 # 바탕과 비슷한 흰 우유: 컵 바깥선을 이어 속을 채운다
        ys, xs = np.nonzero(body)
        pts = np.column_stack([xs, ys])
        hull = Image.new('L', cell.size)
        ImageDraw.Draw(hull).polygon([tuple(map(int, pts[v])) for v in ConvexHull(pts).vertices], fill=1)
        body = np.asarray(hull) > 0
        shadow = np.zeros_like(body)
    parts, n = ndimage.label(body)
    sizes = ndimage.sum(body, parts, range(1, n + 1))
    body = np.isin(parts, [k + 1 for k, size in enumerate(sizes) if size > 120])
    keep = np.asarray(Image.fromarray((body * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8))).astype(float) / 255
    dark = np.where(shadow, np.clip(drop.mean(axis=2) / 255 * 1.4, 0, .5), 0) * (1 - keep)
    full = keep + dark
    rgb = a * (keep / np.maximum(full, 1e-3))[..., None]
    cell = Image.fromarray(np.dstack([rgb, full * 255]).clip(0, 255).astype('uint8'), 'RGBA')
    alpha = Image.fromarray((full * 255).astype('uint8')).point(lambda v: 255 if v > 24 else 0)
    cell.crop(alpha.getbbox()).save(out / f'{word}.webp', quality=88)
    print(word, end=' ')

key = Image.open('preview/assets/world/prop-key.webp')     # 그림판에 없는 낱말
key.thumbnail((240, 240))
key.save(out / 'key.webp', quality=88)
