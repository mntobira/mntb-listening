#!/usr/bin/env python3
"""
TOEIC® L&R リスニング（全15回・120トラック）の「ElevenLabs Eleven v4」用 台本PDFを作る。

■ 旧 build_elevenlabs_pdf.py（Multilingual v2 向け）との違い
  ・v4 は SSML の <break> を読まない → 間は [pause] / [long pause] のオーディオタグで入れる
  ・話者を「男1・女1・男2・女2」で指定（行ごとに話者ラベルを付ける）
      Part 2 … 質問者／応答者（男1・女1）   Part 3 … 2人の会話（男1・女1）   Part 4 … ひとりの説明文（男2・女2）
  ・点線の枠＝そのまま ElevenLabs に貼る文字。話者ラベルは枠の外（コピー対象外）

入力: docs/elevenlabs_toeic_listening/manifest_v4.json（export-manifest-v4.mts で生成）
出力: docs/elevenlabs_toeic_listening/ElevenLabs_v4_TOEICリスニング_全15回_台本.pdf
生成後に pdftotext で全ターンの英文一致・合字ゼロ・ファイル名の存在を自動検証する。
"""
import io
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_elevenlabs_pdf import (  # noqa: E402  フォント登録・描画部品を流用
    BORDER, BOXW, GOLD_BG, GREY, H, ML, MUTED, NAVY, SOFT_BG, W,
    draw_ja_wrapped, mdraw, mwidth, wrap_en_line,
)
from reportlab.lib import colors  # noqa: E402
from reportlab.lib.units import mm  # noqa: E402
from reportlab.pdfbase import pdfmetrics  # noqa: E402
from reportlab.pdfgen import canvas  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OUT_DIR = os.path.join(ROOT, 'docs/elevenlabs_toeic_listening')
MANIFEST_PATH = os.path.join(OUT_DIR, 'manifest_v4.json')
PDF_PATH = os.path.join(OUT_DIR, 'ElevenLabs_v4_TOEICリスニング_全15回_台本.pdf')

TAG_COLOR = colors.HexColor('#B45309')
SPEAKERS = {
    '女1': ('Woman 1', colors.HexColor('#BE185D'), colors.HexColor('#FCE7F3')),
    '男1': ('Man 1', colors.HexColor('#1D4ED8'), colors.HexColor('#DBEAFE')),
    '女2': ('Woman 2', colors.HexColor('#7E22CE'), colors.HexColor('#F3E8FF')),
    '男2': ('Man 2', colors.HexColor('#0F766E'), colors.HexColor('#CCFBF1')),
}
CHIP_W = 21 * mm
BOX_X = ML + CHIP_W + 2 * mm
BOX_W = BOXW - CHIP_W - 2 * mm
FONT = 8.8
LEAD = FONT * 1.38
PAD = 2.2 * mm
FOOT_Y = 14 * mm


class Doc:
    def __init__(self, total_pages: int, buf) -> None:
        self.c = canvas.Canvas(buf, pagesize=(W, H))
        self.c.setTitle('ElevenLabs Eleven v4 収録用台本 TOEIC リスニング 全15回')
        self.c.setAuthor('まなとび')
        self.total = total_pages
        self.page = 1
        self.y = H - 20 * mm

    def footer(self) -> None:
        c = self.c
        c.setFillColor(MUTED)
        mdraw(c, ML, 8.5 * mm, 'まなとび　TOEIC リスニング 全15回　ElevenLabs Eleven v4 収録用台本', 8)
        mdraw(c, W - ML, 8.5 * mm, f'{self.page} / {self.total}', 8.5, right=True)

    def new_page(self, title: str | None = None) -> None:
        self.footer()
        self.c.showPage()
        self.page += 1
        self.y = H - 20 * mm
        if title:
            self.heading(title)

    def heading(self, text: str, hint: str = '') -> None:
        c = self.c
        c.setFillColor(NAVY)
        mdraw(c, ML, H - 14 * mm, text, 11.5, bold_en=True)
        if hint:
            c.setFillColor(GREY)
            mdraw(c, W - ML, H - 14 * mm, hint, 8.0, right=True)
        self.y = H - 21.5 * mm

    def finish(self) -> None:
        self.footer()
        self.c.showPage()
        self.c.save()


def wrap_lines(text: str, max_w: float) -> list[str]:
    rows: list[str] = []
    for raw in text.split('\n'):
        rows.extend(wrap_en_line(raw, 'EN', FONT, max_w))
    return rows


def draw_en_line(c: canvas.Canvas, x: float, y: float, line: str) -> None:
    """[pause] のようなタグだけ色を変えて描く（幅は同じフォントなのでコピー結果は変わらない）"""
    for seg in re.split(r'(\[[^\]]+\])', line):
        if not seg:
            continue
        c.setFillColor(TAG_COLOR if seg.startswith('[') and seg.endswith(']') else colors.black)
        c.setFont('EN', FONT)
        c.drawString(x, y, seg)
        x += pdfmetrics.stringWidth(seg, 'EN', FONT)


def turn_height(turn: dict) -> float:
    n = len(wrap_lines(turn['text'], BOX_W - 6 * mm))
    return max(n * LEAD + PAD * 2, 11 * mm)


def track_height(tr: dict) -> float:
    return 7 * mm + sum(turn_height(t) + 1.6 * mm for t in tr['turns']) + 2.5 * mm


def draw_track(doc: Doc, tr: dict) -> None:
    c = doc.c
    need = track_height(tr)
    if doc.y - need < FOOT_Y:
        doc.new_page(f"第{tr['round']:02d}回（つづき）")
    y = doc.y

    # 見出し（枠の外：コピー対象外）
    c.setFillColor(NAVY)
    c.setFont('ENB', 9.8)
    c.drawString(ML, y, tr['fileName'])
    fw = pdfmetrics.stringWidth(tr['fileName'], 'ENB', 9.8)
    uniq = []
    for t in tr['turns']:
        if t['speaker'] not in uniq:
            uniq.append(t['speaker'])
    kind = '1人（通常の読み上げ）' if tr['mode'] == 'speech' else f'{len(uniq)}人（複数話者・Dialogue）'
    c.setFillColor(GREY)
    mdraw(c, ML + fw + 3 * mm, y, f"{tr['titleJa']} ｜ {kind}", 7.6)
    # 収録チェック欄
    c.setStrokeColor(BORDER)
    c.setLineWidth(0.7)
    c.rect(W - ML - 4 * mm, y - 0.4 * mm, 3.4 * mm, 3.4 * mm, stroke=1, fill=0)
    c.setFillColor(MUTED)
    mdraw(c, W - ML - 5.2 * mm, y, '収録済', 7.2, right=True)
    y -= 3.2 * mm

    for t in tr['turns']:
        h = turn_height(t)
        label, dark, light = SPEAKERS[t['speaker']]
        # 話者チップ（枠の外）
        c.setFillColor(light)
        c.setStrokeColor(dark)
        c.setLineWidth(0.8)
        c.roundRect(ML, y - h, CHIP_W, h, 2 * mm, stroke=1, fill=1)
        c.setFillColor(dark)
        cy = y - h / 2
        mdraw(c, ML + CHIP_W / 2 - mwidth(t['speaker'], 12.5) / 2, cy + 0.6 * mm, t['speaker'], 12.5)
        c.setFont('ENB', 6.8)
        c.drawCentredString(ML + CHIP_W / 2, cy - 3.6 * mm, label)
        # 点線のコピー枠
        c.setFillColor(SOFT_BG)
        c.setStrokeColor(NAVY)
        c.setDash(3.5, 2.5)
        c.setLineWidth(1.0)
        c.roundRect(BOX_X, y - h, BOX_W, h, 2.2 * mm, stroke=1, fill=1)
        c.setDash()
        ty = y - PAD - FONT * 0.85
        for row in wrap_lines(t['text'], BOX_W - 6 * mm):
            draw_en_line(c, BOX_X + 3 * mm, ty, row)
            ty -= LEAD
        y -= h + 1.6 * mm
    doc.y = y - 2.5 * mm


def draw_cover(doc: Doc) -> None:
    c = doc.c
    c.setFillColor(NAVY)
    c.roundRect(ML, H - 34 * mm, BOXW, 21 * mm, 3 * mm, stroke=0, fill=1)
    c.setFillColor(colors.white)
    mdraw(c, ML + 5 * mm, H - 22 * mm, 'ElevenLabs Eleven v4 収録用台本　TOEIC リスニング 全15回', 15, bold_en=True)
    mdraw(c, ML + 5 * mm, H - 29.5 * mm, '全15回 × 8本 ＝ 計120ファイル（Part 2 応答90・Part 3 会話15・Part 4 説明文15）／話者は 男1・女1・男2・女2 で指定', 8.6)

    y = H - 42 * mm
    # ---- 声の割り当て表 ----
    c.setFillColor(NAVY)
    mdraw(c, ML, y, '■ 1. 声の割り当て（先に4つの声を決めて、お気に入り登録しておく）', 10.8)
    y -= 4 * mm
    rows = [
        ('女1', '女性', 'Part 2 の女性の話者（質問する側／応答する側）・Part 3 の女性'),
        ('男1', '男性', 'Part 2 の男性の話者（質問する側／応答する側）・Part 3 の男性'),
        ('女2', '女性', 'Part 4 の説明文（女性ナレーター）。女1 と聞き分けられる別の声'),
        ('男2', '男性', 'Part 4 の説明文（男性ナレーター）。男1 と聞き分けられる別の声'),
    ]
    rh = 10.5 * mm
    for spk, gender, use in rows:
        label, dark, light = SPEAKERS[spk]
        c.setFillColor(light)
        c.setStrokeColor(dark)
        c.setLineWidth(0.8)
        c.roundRect(ML, y - rh, 17 * mm, rh, 2 * mm, stroke=1, fill=1)
        c.setFillColor(dark)
        mdraw(c, ML + 8.5 * mm - mwidth(spk, 12.5) / 2, y - 5 * mm, spk, 12.5)
        c.setFont('ENB', 6.4)
        c.drawCentredString(ML + 8.5 * mm, y - 8.7 * mm, label)
        c.setFillColor(colors.black)
        mdraw(c, ML + 19.5 * mm, y - 4.4 * mm, f'{gender}の声：{use}', 8.4)
        c.setFillColor(MUTED)
        mdraw(c, ML + 19.5 * mm, y - 8.6 * mm, '選んだ声の名前：', 7.6)
        c.setStrokeColor(BORDER)
        c.setLineWidth(0.5)
        c.line(ML + 19.5 * mm + mwidth('選んだ声の名前：', 7.6), y - 9.0 * mm, ML + 95 * mm, y - 9.0 * mm)
        y -= rh + 1.6 * mm

    sections = [
        '■ 2. 録り方（本数ごとに2通り）',
        '・Part 2（応答）と Part 3（会話）＝複数話者：ElevenLabs の「Dialogue（複数話者）」で録ります。話者を 男1・女1 の2人にして、それぞれに上の声を割り当て、'
        '各行の点線枠の中の文字を「その話者の行」に貼り付けます。1本ずつ生成し、見出しのファイル名（例 tpl_r01_p2_q1.mp3）で保存します。',
        '・Part 4（説明文）＝ひとり：通常の読み上げ（Text to Speech）で、その行の話者（男2 または 女2）の声を選び、点線枠の中をまるごと貼り付けます。',
        '・話者チップ（男1・女1 など）は枠の外の目印です。点線枠の中だけをコピーしてください。画面の名称は ElevenLabs の更新で多少変わることがあります。',
        '■ 3. v4 向けの書き方（旧 v2 用の原稿からの変更点）',
        '・v4 は SSML の <break> を読みません。間は [pause]（短い間）と [long pause]（長い間）で入れてあります（色付きの文字）。',
        '・Part 2 は「質問 → [long pause] → A. … [pause] B. … [pause] C. …」。Part 4 は段落の間に [pause] を入れています。',
        '・速度スライダーはありません。聞き取りやすさは Stability を高め（目安 0.7〜0.8）にして揃えてください（目安なので、1本試して調整）。',
        '・同じ原稿でも毎回少し違う読みになります。2〜3テイク聞いて、いちばん聞き取りやすいものを採用してください。',
        '・タグが声に出して読まれてしまったときは、その行だけ作り直してください。間の長さが短い／長いときは、録音後に編集ソフトで調整できます。',
        '・文字数：いちばん長い会話でも約1,030字、説明文は約780字で、v4 の1回あたりの上限に収まります。',
        '■ 4. アプリへの取り込み',
        '・録った .mp3 を1つのフォルダに入れて次を1行実行：　python3 scripts/toeic-listening-audio/import_mp3.py <MP3のフォルダ>',
        '・public/audio/toeic_listening/<ファイル名>.mp3 へコピーされ、index.json が自動で更新されます。1回分ずつ追加しても動きます。',
        '・tpl_r01_p3.mp3 だけはすでに入っています（別の声で録音済みの可能性があります）。声を揃えたい場合は、この台本で録り直してください。',
        '■ 5. 声の選び方のおすすめ',
        '・アメリカ英語で聞き取りやすい声を、男女2人ずつ（計4人）。Part 3（男1・女1）と Part 4（男2・女2）は別の声にしておくと、問題ごとに聞き分けやすくなります。',
        '・4つの声は、ElevenLabs のボイス選択でお気に入り登録しておくと、全120本で同じ声を使い回せます。',
    ]
    y -= 1.5 * mm
    for p in sections:
        head = p.startswith('■')
        if head:
            y -= 2.2 * mm
            c.setFillColor(NAVY)
            size, lead = 10.8, 15
        else:
            c.setFillColor(colors.black)
            size, lead = 8.6, 12.6
        y = draw_ja_wrapped(c, ML, y, p, size, BOXW, lead)

    c.setFillColor(GOLD_BG)
    c.setStrokeColor(BORDER)
    c.setLineWidth(0.6)
    c.roundRect(ML, 14 * mm, BOXW, 12 * mm, 2 * mm, stroke=1, fill=1)
    c.setFillColor(GREY)
    mdraw(c, ML + 3 * mm, 20.8 * mm, '※ 本台本はすべて「まなとび」オリジナルの書き下ろし問題です（実在しない架空の社名・人名・施設名を使用）。', 8.0)
    mdraw(c, ML + 3 * mm, 16.5 * mm, '※ TOEIC is a registered trademark of ETS. This product is not endorsed or approved by ETS.', 7.8)
    assert y > 27 * mm, f'表紙がはみ出しています y={y / mm:.1f}mm'


def draw_overview(doc: Doc, tracks: list[dict]) -> None:
    """全15回の話者一覧（どの回のどの問題が 男/女 か）を1ページにまとめる"""
    c = doc.c
    doc.heading('話者一覧（全15回）', '質問者 → 応答者 の順')
    y = doc.y
    cols = [('回', 12), ('問1', 24), ('問2', 24), ('問3', 24), ('問4', 24), ('問5', 24), ('問6', 24), ('Part 3', 19), ('Part 4', 11)]
    scale = BOXW / (sum(w for _, w in cols) * mm)
    xs = []
    x = ML
    for _, w in cols:
        xs.append(x)
        x += w * mm * scale
    c.setFillColor(NAVY)
    c.rect(ML, y - 5.5 * mm, BOXW, 6.5 * mm, stroke=0, fill=1)
    c.setFillColor(colors.white)
    for (name, _), cx in zip(cols, xs):
        mdraw(c, cx + 1.5 * mm, y - 3.6 * mm, name, 8.4)
    y -= 6.5 * mm
    rh = 9.2 * mm
    for r in range(1, 16):
        rt = [t for t in tracks if t['round'] == r]
        cells = [f'第{r:02d}回']
        for t in [x for x in rt if x['part'] == 'Part 2']:
            cells.append(f"{t['turns'][0]['speaker']}→{t['turns'][1]['speaker']}")
        p3 = next(x for x in rt if x['part'] == 'Part 3')
        p4 = next(x for x in rt if x['part'] == 'Part 4')
        cells.append(f"{p3['turns'][0]['speaker']}／{[s for s in ('男1', '女1') if s != p3['turns'][0]['speaker']][0]}")
        cells.append(p4['turns'][0]['speaker'])
        if r % 2 == 0:
            c.setFillColor(SOFT_BG)
            c.rect(ML, y - rh + 1.8 * mm, BOXW, rh, stroke=0, fill=1)
        c.setFillColor(colors.black)
        for text, cx in zip(cells, xs):
            mdraw(c, cx + 1.5 * mm, y - 4 * mm, text, 8.4)
        y -= rh
    c.setFillColor(GREY)
    y -= 1.5 * mm
    y = draw_ja_wrapped(
        c, ML, y,
        '・Part 2 は問題ごとに、質問する人と答える人の性別が反対です（元の問題データの男女指定どおり）。Part 3 の会話は女性1人・男性1人です。',
        8.2, BOXW, 12,
    )
    doc.y = y


def render(total_pages: int, buf, tracks: list[dict]) -> int:
    doc = Doc(total_pages, buf)
    draw_cover(doc)
    doc.new_page()
    draw_overview(doc, tracks)
    for r in range(1, 16):
        doc.new_page()
        doc.heading(f'第{r:02d}回　Part 2（問1〜6）→ Part 3 → Part 4', '点線枠の中だけを ElevenLabs に貼り付け')
        for tr in [t for t in tracks if t['round'] == r]:
            draw_track(doc, tr)
    doc.finish()
    return doc.page


def verify_pdf(pdf_path: str, tracks: list[dict], expected_pages: int) -> None:
    raw = subprocess.run(['pdftotext', '-raw', pdf_path, '-'], capture_output=True, text=True, check=True).stdout
    flat = re.sub(r'\s+', ' ', raw)
    missing = []
    for tr in tracks:
        if tr['fileName'] not in flat:
            missing.append(tr['fileName'])
        for t in tr['turns']:
            if re.sub(r'\s+', ' ', t['text']).strip() not in flat:
                missing.append(f"{tr['trackId']}:{t['speaker']}")
    ligatures = [ch for ch in ('ﬁ', 'ﬂ', 'ﬀ', 'ﬃ', 'ﬄ') if ch in raw]
    info = subprocess.run(['pdfinfo', pdf_path], capture_output=True, text=True, check=True).stdout
    m = re.search(r'Pages:\s+(\d+)', info)
    pages = int(m.group(1)) if m else 0
    print(f'[verify_pdf] Pages={pages} (expected {expected_pages}), Tracks={len(tracks)}, Missing={len(missing)}, Ligatures={ligatures}')
    if missing:
        raise AssertionError(f'PDF 内で一致が確認できない: {missing[:6]}')
    if ligatures:
        raise AssertionError(f'合字が混入: {ligatures}')
    if pages != expected_pages:
        raise AssertionError(f'ページ数不一致: {pages} != {expected_pages}')


def main() -> None:
    if not os.path.exists(MANIFEST_PATH):
        raise SystemExit(f'先に export-manifest-v4.mts を実行してください: {MANIFEST_PATH}')
    tracks: list[dict] = json.load(open(MANIFEST_PATH, encoding='utf-8'))['tracks']
    assert len(tracks) == 120, f'120トラック必要ですが {len(tracks)} 件'
    pages = render(99, io.BytesIO(), tracks)  # 1回目：総ページ数を数える
    with open(PDF_PATH, 'wb') as f:
        render(pages, f, tracks)  # 2回目：総ページ数入りで書き出す
    verify_pdf(PDF_PATH, tracks, pages)
    print(f'[build] {PDF_PATH}')


if __name__ == '__main__':
    main()
