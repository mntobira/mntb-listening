#!/usr/bin/env python3
"""
TOEIC® L&R リスニング Part 2 のうち「文を直したので録り直す分」だけの ElevenLabs Eleven v4 台本PDFを作る。

入力: docs/elevenlabs_toeic_listening/manifest_v4.json（export-manifest-v4.mts で生成）
      と、直したトラックID一覧（引数の JSON ファイル。無ければ下の CHANGED を使う）
出力: docs/elevenlabs_toeic_listening/更新版_ElevenLabs_v4_録り直し分_Part2_第06〜15回.pdf

部品は build_elevenlabs_v4_pdf.py（全120本版）をそのまま流用する。
"""
import io
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_elevenlabs_v4_pdf as v4  # noqa: E402
from build_elevenlabs_v4_pdf import (  # noqa: E402
    BORDER, BOXW, GOLD_BG, GREY, H, ML, MUTED, NAVY, SOFT_BG, SPEAKERS, W,
    Doc, draw_ja_wrapped, draw_track, mdraw, mwidth, verify_pdf,
)
from reportlab.lib import colors  # noqa: E402
from reportlab.lib.units import mm  # noqa: E402

PDF_PATH = os.path.join(v4.OUT_DIR, '更新版_ElevenLabs_v4_録り直し分_Part2_第06〜15回.pdf')
FOOT = 'まなとび　TOEIC リスニング Part 2 録り直し分　ElevenLabs Eleven v4 収録用台本'


class RerecordDoc(Doc):
    def __init__(self, total_pages: int, buf) -> None:
        super().__init__(total_pages, buf)
        self.c.setTitle('ElevenLabs Eleven v4 録り直し用台本 TOEIC リスニング Part 2')

    def footer(self) -> None:
        c = self.c
        c.setFillColor(MUTED)
        mdraw(c, ML, 8.5 * mm, FOOT, 8)
        mdraw(c, W - ML, 8.5 * mm, f'{self.page} / {self.total}', 8.5, right=True)


def draw_cover(doc: RerecordDoc, tracks: list[dict]) -> None:
    c = doc.c
    c.setFillColor(NAVY)
    c.roundRect(ML, H - 34 * mm, BOXW, 21 * mm, 3 * mm, stroke=0, fill=1)
    c.setFillColor(colors.white)
    mdraw(c, ML + 5 * mm, H - 22 * mm, f'録り直し用台本　Part 2（応答）　{len(tracks)}本', 15, bold_en=True)
    mdraw(c, ML + 5 * mm, H - 29.5 * mm, '第6回〜第15回のうち、英文を直した問題だけです（ElevenLabs Eleven v4）', 8.8)

    y = H - 42 * mm
    paras = [
        '■ 1. これは何のPDFか',
        f'・Part 2 の選択肢の英文を直したので、前に録った MP3 と中身が合わなくなりました。合わなくなった {len(tracks)} 本だけを、この PDF で録り直します。',
        '・合わなくなった古い MP3 は、アプリのフォルダから外してあります。録り直しが終わるまで、その問題はアプリが端末の読み上げで代わりに読みます。',
        '・第1回〜第5回は収録済みです。第6回〜第15回の、直していない問題の MP3 も、そのまま使えます。',
        '■ 2. 声（これまでと同じ声を使う）',
        '・男1（Man 1）と 女1（Woman 1）の2人です。前に Part 2 を録ったときと同じ声を選んでください（声が変わると、同じ回の中で聞こえ方が違ってしまいます）。',
        '・Part 2 は「質問する人」と「答える人」で性別が反対です。各ファイルの左のチップ（男1／女1）が、その行の話者です。',
        '■ 3. 録り方',
        '・ElevenLabs の「Dialogue（複数話者）」を使います。話者を 男1・女1 にして、各行の点線枠の中の文字を、その話者の行に貼り付けます。',
        '・1本ずつ生成して、見出しのファイル名（例 tpl_r06_p2_q1.mp3）で保存します。点線枠の外の文字（チップ・見出し）は貼り付けません。',
        '・[pause]（短い間）と [long pause]（長い間）は色付きの文字です。枠の中にそのまま貼ります。声に出して読まれてしまったら、その本だけ作り直します。',
        '・Stability は高め（目安 0.7〜0.8）にして、他の回と揃えます。2〜3テイク聞いて、聞き取りやすいものを選びます。',
        '■ 4. アプリへの取り込み',
        '・録った MP3 を1つのフォルダに入れて、次を1行実行します。　python3 scripts/toeic-listening-audio/import_mp3.py <MP3のフォルダ>',
        '・自動で public/audio/toeic_listening/ にコピーされ、index.json が更新されます。1本ずつ追加しても大丈夫です。',
        '■ 5. 録り直すファイル一覧（見出しの順番どおり。録ったら□にチェック）',
    ]
    for p in paras:
        head = p.startswith('■')
        if head:
            y -= 2.0 * mm
            c.setFillColor(NAVY)
            size, lead = 10.6, 14.5
        else:
            c.setFillColor(colors.black)
            size, lead = 8.5, 12.3
        y = draw_ja_wrapped(c, ML, y, p, size, BOXW, lead)

    # ファイル一覧（4列）
    cols = 4
    colw = BOXW / cols
    rows = (len(tracks) + cols - 1) // cols
    y -= 1.0 * mm
    for i, tr in enumerate(tracks):
        col, row = i // rows, i % rows
        x = ML + col * colw
        yy = y - row * 5.0 * mm
        c.setStrokeColor(BORDER)
        c.setLineWidth(0.6)
        c.rect(x, yy - 0.4 * mm, 2.8 * mm, 2.8 * mm, stroke=1, fill=0)
        c.setFillColor(colors.black)
        c.setFont('EN', 8.2)
        c.drawString(x + 4.2 * mm, yy, tr['fileName'].replace('.mp3', ''))
    y -= rows * 5.0 * mm

    c.setFillColor(GOLD_BG)
    c.setStrokeColor(BORDER)
    c.setLineWidth(0.6)
    c.roundRect(ML, 14 * mm, BOXW, 12 * mm, 2 * mm, stroke=1, fill=1)
    c.setFillColor(GREY)
    mdraw(c, ML + 3 * mm, 20.8 * mm, '※ 本台本はすべて「まなとび」オリジナルの書き下ろし問題です（実在しない架空の社名・人名・施設名を使用）。', 8.0)
    mdraw(c, ML + 3 * mm, 16.5 * mm, '※ TOEIC is a registered trademark of ETS. This product is not endorsed or approved by ETS.', 7.8)
    assert y > 28 * mm, f'表紙がはみ出しています y={y / mm:.1f}mm'


def render(total_pages: int, buf, tracks: list[dict]) -> int:
    doc = RerecordDoc(total_pages, buf)
    draw_cover(doc, tracks)
    rounds = sorted({t['round'] for t in tracks})
    for r in rounds:
        doc.new_page()
        n = sum(1 for t in tracks if t['round'] == r)
        doc.heading(f'第{r:02d}回　Part 2　録り直し {n}本', '点線枠の中だけを ElevenLabs に貼り付け')
        for tr in [t for t in tracks if t['round'] == r]:
            draw_track(doc, tr)
    doc.finish()
    return doc.page


def main() -> None:
    changed_path = sys.argv[1] if len(sys.argv) > 1 else '/tmp/work/changed.json'
    changed = json.load(open(changed_path, encoding='utf-8'))
    all_tracks = json.load(open(v4.MANIFEST_PATH, encoding='utf-8'))['tracks']
    by_id = {t['trackId']: t for t in all_tracks}
    tracks = [by_id[k] for k in changed]
    assert tracks, '録り直すトラックがありません'
    pages = render(99, io.BytesIO(), tracks)
    with open(PDF_PATH, 'wb') as f:
        render(pages, f, tracks)
    verify_pdf(PDF_PATH, tracks, pages)
    print(f'[build] {PDF_PATH} ({len(tracks)}本)')


if __name__ == '__main__':
    main()
