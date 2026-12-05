"""TimelineHeader: chapter number + title with an 8-segment progress bar (bottom left)."""
from PIL import ImageDraw
from .typo import font, tracked, TEXT, ACCENT, ease


def draw_header(layer, chapter, n_chapters, title, age, dur=4.6):
    if age < 0 or age > dur:
        return
    a = ease(age / 0.6) * (1 - ease((age - dur + 0.7) / 0.7))
    if a <= 0:
        return
    d = ImageDraw.Draw(layer)
    H = layer.size[1]
    x, y = 96, H - 150
    slide = (1 - ease(age / 0.8)) * 24
    tw = d.textlength(title, font=font(34, 'SemiBold'))
    d.rounded_rectangle([x - 26, y - 22, x + max(tw, 330) + 30, y + 112], 16, fill=(5, 6, 10, int(110 * a)))
    tracked(d, (x + slide, y), f"CHAPTER {chapter:02d}", font(22, "Bold"), (*ACCENT, int(255 * a)), 4)
    d.text((x + slide, y + 34), title, font=font(34, "SemiBold"), fill=(*TEXT, int(255 * a)))
    seg, gap = 34, 8
    for i in range(n_chapters):
        col = ACCENT if i + 1 == chapter else TEXT
        al = 0.95 if i + 1 == chapter else (0.45 if i + 1 < chapter else 0.18)
        grow = ease((age - 0.2 - i * 0.04) / 0.5)
        d.rectangle([x + i * (seg + gap), y + 88, x + i * (seg + gap) + seg * grow, y + 91], fill=(*col, int(255 * a * al)))
