"""改訂版 問8 の4枚組（2×2）の線画を PIL で描く。"""
from pathlib import Path
from PIL import Image, ImageDraw
W, H = 1260, 840
im = Image.new('L', (W, H), 255); d = ImageDraw.Draw(im)
def line(pts, w=5): d.line(pts, fill=0, width=w, joint='curve')
def panel(ox, oy, book, cup, pen):
    d.rectangle([ox + 8, oy + 8, ox + 622, oy + 412], outline=0, width=3)
    T = oy + 320; line([(ox + 40, T), (ox + 590, T)])
    bx = ox + 120
    if book == 'closed':
        d.rectangle([bx, T - 56, bx + 220, T], outline=0, width=5, fill=255)
        line([(bx + 14, T - 42), (bx + 220, T - 42)], 3); line([(bx + 14, T - 14), (bx + 220, T - 14)], 3)
    else:
        for s in (-1, 1):
            d.polygon([(bx + 110, T - 6), (bx + 110 + s * 130, T - 22), (bx + 110 + s * 130, T - 44), (bx + 110, T - 30)], outline=0, fill=255, width=5)
    top = {'closed': T - 56, 'open': T - 28}[book]
    cx, cy = (bx + 110, top) if cup == 'on' else (ox + 470, T)
    if pen == 'in':
        line([(cx + 5, cy - 90), (cx + 62, cy - 210)], 14)
    d.rectangle([cx - 45, cy - 120, cx + 45, cy], outline=0, width=5, fill=255)
    d.arc([cx + 25, cy - 100, cx + 85, cy - 35], -90, 90, fill=0, width=5)
    if pen == 'out':
        px = ox + 385 if cup == 'on' else ox + 45
        line([(px, T - 12), (px + 140 if cup == 'on' else px + 65, T - 12)], 14)
panel(0, 0, 'closed', 'on', 'out'); panel(630, 0, 'closed', 'on', 'in')
panel(0, 420, 'closed', 'beside', 'in'); panel(630, 420, 'open', 'on', 'in')
im.save(Path(__file__).parent / 'assets/img/kyotsu2027_l_q08new_pics.jpg', quality=90)
