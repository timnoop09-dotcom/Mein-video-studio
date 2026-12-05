"""Caption: the current sentence, large and high-contrast at the top of the frame.
The key word turns to the accent colour exactly when the narrator says it."""
import re
from PIL import ImageDraw
from .typo import font, TEXT, ACCENT, mix, ease

SIZE = 50
MAXW = 1560
LINE_H = 64
TOP = 50


def chunks(sentence):
    """Split long sentences into at most two readable chunks (never a paragraph)."""
    words = sentence["words"]
    text = " ".join(w["w"] for w in words)
    if len(text) <= 80:
        return [words]
    n = len(words)
    best, score = n // 2, 1e9
    acc = 0
    for i in range(1, n):
        acc += len(words[i - 1]["w"]) + 1
        frac = acc / len(text)
        if 0.3 < frac < 0.7:
            s = abs(frac - 0.5) * 2 - (0.6 if re.search(r"[,:;]$", words[i - 1]["w"]) else 0)
            if s < score:
                best, score = i, s
    return [words[:best], words[best:]]


def key_indices(words, key):
    kw = [k.lower() for k in re.findall(r"[\w']+", key)]
    toks = [re.sub(r"[^\w']", "", w["w"]).lower() for w in words]
    for i in range(len(toks) - len(kw) + 1):
        if toks[i:i + len(kw)] == kw:
            return set(range(i, i + len(kw)))
    return set()


def layout(draw, words):
    f = font(SIZE)
    space = draw.textlength(" ", font=f)
    lines, cur, w = [], [], 0
    for i, wd in enumerate(words):
        ww = draw.textlength(wd["w"], font=f)
        if cur and w + space + ww > MAXW:
            lines.append((cur, w)); cur, w = [], 0
        cur.append((i, ww)); w += (space if len(cur) > 1 else 0) + ww
    if cur:
        lines.append((cur, w))
    return lines, space


def draw_caption(layer, words, keyset, t, alpha):
    """layer: RGBA PIL image (full frame)."""
    if alpha <= 0:
        return
    d = ImageDraw.Draw(layer)
    f = font(SIZE)
    lines, space = layout(d, words)
    W = layer.size[0]
    for li, (items, lw) in enumerate(lines):
        x = (W - lw) / 2
        y = TOP + li * LINE_H
        for (i, ww) in items:
            wd = words[i]
            col = TEXT
            if i in keyset:
                k = ease((t - wd["t"] + 0.06) / 0.18)
                col = mix(TEXT, ACCENT, k)
            # soft dark outline for legibility on bright disk regions
            for ox, oy in ((0, 3), (2, 2), (-2, 2), (0, -1)):
                d.text((x + ox, y + oy), wd["w"], font=f, fill=(0, 0, 0, int(120 * alpha)))
            d.text((x, y), wd["w"], font=f, fill=(*col, int(255 * alpha)))
            x += ww + space
    return len(lines)
