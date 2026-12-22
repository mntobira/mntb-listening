#!/usr/bin/env python3
"""
TOEIC® L&R リスニング Part 1（写真描写）90問ぶんの PDF を2つ作る。

  1) 画像プロンプト PDF … AI 画像生成に貼る英文（点線枠）。保存名は tpl_rNN_p1_qN.jpg
  2) 音声プロンプト PDF … ElevenLabs Eleven v4 に貼る台本（点線枠）。保存名は tpl_rNN_p1_qN.mp3

入力: docs/toeic_listening_part1/manifest_part1.json（export-part1.mts で生成）
出力: docs/toeic_listening_part1/*.pdf
生成後に pdftotext / pdfinfo で全90問の一致・合字ゼロ・ページ数を自動検証する。
"""
import io
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_elevenlabs_pdf import (  # noqa: E402
    BORDER, BOXW, GOLD_BG, GREY, H, ML, MUTED, NAVY, SOFT_BG, W,
    draw_ja_wrapped, mdraw, mwidth, wrap_en_line,
)
from reportlab.lib import colors  # noqa: E402
from reportlab.lib.units import mm  # noqa: E402
from reportlab.pdfbase import pdfmetrics  # noqa: E402
from reportlab.pdfgen import canvas  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OUT_DIR = os.path.join(ROOT, 'docs/toeic_listening_part1')
MANIFEST = os.path.join(OUT_DIR, 'manifest_part1.json')
IMG_PDF = os.path.join(OUT_DIR, '更新版_Part1_画像プロンプト_全90枚.pdf')
AUD_PDF = os.path.join(OUT_DIR, '更新版_Part1_音声プロンプト_ElevenLabs_全90本.pdf')

FONT = 8.8
LEAD = FONT * 1.38
PAD = 2.2 * mm
FOOT_Y = 14 * mm
TAG_COLOR = colors.HexColor('#B45309')
SPK = {
    '女1': ('Woman 1', colors.HexColor('#BE185D'), colors.HexColor('#FCE7F3')),
    '男1': ('Man 1', colors.HexColor('#1D4ED8'), colors.HexColor('#DBEAFE')),
    '女2': ('Woman 2', colors.HexColor('#7E22CE'), colors.HexColor('#F3E8FF')),
    '男2': ('Man 2', colors.HexColor('#047857'), colors.HexColor('#D1FAE5')),
}
TRADEMARK = '※ TOEIC is a registered trademark of ETS. This product is not endorsed or approved by ETS.'


def wrap(text: str, max_w: float) -> list[str]:
    rows: list[str] = []
    for raw in text.split('\n'):
        rows.extend(wrap_en_line(raw, 'EN', FONT, max_w))
    return rows


def draw_en(c: canvas.Canvas, x: float, y: float, line: str, tags: bool) -> None:
    for seg in re.split(r'(\[[^\]]+\])', line) if tags else [line]:
        if not seg:
            continue
        c.setFillColor(TAG_COLOR if tags and seg.startswith('[') and seg.endswith(']') else colors.black)
        c.setFont('EN', FONT)
        c.drawString(x, y, seg)
        x += pdfmetrics.stringWidth(seg, 'EN', FONT)


class Doc:
    def __init__(self, total: int, buf, title: str, foot: str) -> None:
        self.c = canvas.Canvas(buf, pagesize=(W, H))
        self.c.setTitle(title)
        self.c.setAuthor('まなとび')
        self.foot = foot
        self.total = total
        self.page = 1
        self.y = H - 20 * mm

    def footer(self) -> None:
        self.c.setFillColor(MUTED)
        mdraw(self.c, ML, 8.5 * mm, self.foot, 8)
        mdraw(self.c, W - ML, 8.5 * mm, f'{self.page} / {self.total}', 8.5, right=True)

    def new_page(self, head: str = '', hint: str = '') -> None:
        self.footer()
        self.c.showPage()
        self.page += 1
        self.y = H - 20 * mm
        if head:
            self.heading(head, hint)

    def heading(self, text: str, hint: str = '') -> None:
        self.c.setFillColor(NAVY)
        mdraw(self.c, ML, H - 14 * mm, text, 11.5, bold_en=True)
        if hint:
            self.c.setFillColor(GREY)
            mdraw(self.c, W - ML, H - 14 * mm, hint, 8.0, right=True)
        self.y = H - 21.5 * mm

    def finish(self) -> None:
        self.footer()
        self.c.showPage()
        self.c.save()


def cover_notes(c: canvas.Canvas, y: float, sections: list[str]) -> float:
    for p in sections:
        if p.startswith('■'):
            y -= 2.2 * mm
            c.setFillColor(NAVY)
            size, lead = 10.8, 15
        else:
            c.setFillColor(colors.black)
            size, lead = 8.6, 12.6
        y = draw_ja_wrapped(c, ML, y, p, size, BOXW, lead)
    return y


def cover_band(c: canvas.Canvas, title: str, sub: str) -> float:
    c.setFillColor(NAVY)
    c.roundRect(ML, H - 34 * mm, BOXW, 21 * mm, 3 * mm, stroke=0, fill=1)
    c.setFillColor(colors.white)
    mdraw(c, ML + 5 * mm, H - 22 * mm, title, 15, bold_en=True)
    mdraw(c, ML + 5 * mm, H - 29.5 * mm, sub, 8.6)
    return H - 42 * mm


def cover_foot(c: canvas.Canvas, y: float) -> None:
    c.setFillColor(GOLD_BG)
    c.setStrokeColor(BORDER)
    c.setLineWidth(0.6)
    c.roundRect(ML, 14 * mm, BOXW, 12 * mm, 2 * mm, stroke=1, fill=1)
    c.setFillColor(GREY)
    mdraw(c, ML + 3 * mm, 20.8 * mm, '※ 本問題はすべて「まなとび」オリジナルの書き下ろしです（実在しない架空の人物・場面です）。', 8.0)
    mdraw(c, ML + 3 * mm, 16.5 * mm, TRADEMARK, 7.8)
    assert y > 27 * mm, f'表紙がはみ出しています y={y / mm:.1f}mm'


# ---------------------------------------------------------------- 画像プロンプト PDF
def img_height(e: dict) -> float:
    n = len(wrap(e['imagePrompt'], BOXW - 6 * mm))
    return 5.5 * mm + 4.2 * mm + n * LEAD + PAD * 2 + 3 * mm


def draw_img_entry(doc: Doc, e: dict, heading: str) -> None:
    c = doc.c
    if doc.y - img_height(e) < FOOT_Y:
        doc.new_page(heading + '（つづき）', '点線枠の中だけを画像生成AIに貼り付け')
    y = doc.y
    c.setFillColor(NAVY)
    c.setFont('ENB', 9.8)
    c.drawString(ML, y, e['photoFile'])
    fw = pdfmetrics.stringWidth(e['photoFile'], 'ENB', 9.8)
    c.setFillColor(GREY)
    mdraw(c, ML + fw + 3 * mm, y, e['titleJa'], 8.0)
    c.setStrokeColor(BORDER)
    c.setLineWidth(0.7)
    c.rect(W - ML - 4 * mm, y - 0.4 * mm, 3.4 * mm, 3.4 * mm, stroke=1, fill=0)
    c.setFillColor(MUTED)
    mdraw(c, W - ML - 5.2 * mm, y, '作成済', 7.2, right=True)
    y -= 4.2 * mm
    c.setFillColor(GREY)
    mdraw(c, ML, y, '写真の内容：' + e['altJa'], 7.8)
    y -= 1.6 * mm
    rows = wrap(e['imagePrompt'], BOXW - 6 * mm)
    h = len(rows) * LEAD + PAD * 2
    c.setFillColor(SOFT_BG)
    c.setStrokeColor(NAVY)
    c.setDash(3.5, 2.5)
    c.setLineWidth(1.0)
    c.roundRect(ML, y - h, BOXW, h, 2.2 * mm, stroke=1, fill=1)
    c.setDash()
    ty = y - PAD - FONT * 0.85
    for row in rows:
        draw_en(c, ML + 3 * mm, ty, row, False)
        ty -= LEAD
    doc.y = y - h - 4.5 * mm


def render_img(total: int, buf, entries: list[dict]) -> int:
    doc = Doc(total, buf, 'TOEIC リスニング Part 1 画像生成プロンプト（全90枚）', 'まなとび　TOEIC リスニング Part 1　画像生成プロンプト')
    c = doc.c
    y = cover_band(c, '画像生成プロンプト　TOEIC リスニング Part 1', '写真描写 全15回 × 6問 ＝ 90枚（点線の枠の中の英文を、画像生成AIにそのまま貼り付けます）')
    y = cover_notes(c, y, [
        '■ 1. このPDFで作るもの',
        '・Part 1（写真描写）の問題で表示する「写真」90枚です。1枚ずつ、点線枠の英文を画像生成AI（Nano Banana・GPT Image・Seedream など何でも可）に貼って作ります。',
        '・各枠の見出しにある「保存名」（例 tpl_r01_p1_q1.jpg）で保存してください。この名前が音声の名前と同じなので、アプリが自動で問題と写真を結びつけます。',
        '■ 2. 画像の決まり（全90枚で共通）',
        '・横長 4:3（例：1600×1200 ピクセル）／形式は JPEG（.jpg）／1枚 300KB 前後までに軽くしておくと、アプリが速く開きます。',
        '・写真のような実写風（リアルな色・自然光）に統一します。イラスト・アニメ調・極端なぼかし加工にはしません。',
        '・写真の中に文字・数字・ロゴ・看板の文字を入れません（読めない模様はOK）。有名人・実在の建物や場所は使いません。',
        '・枠の英文には、上の共通ルールがすでに先頭と末尾に入っています。そのまま貼れば守られます。',
        '■ 3. 作ったあとの確認（大事）',
        '・「写真の内容」（枠の上の日本語）と食い違っていないか、1枚ずつ見てください。特に次の3点です。',
        '　① 人数・性別・持っている物が合っているか　② 描写の根拠になる動作や位置がはっきり見えるか　③ 誤答の英文が当てはまってしまう物（余計な物・人）が写っていないか',
        '・食い違っているときは作り直してください。誤答の英文が1つでも当てはまる写真は使いません。',
        '・枠の Important: 以降は、答えが2つにならないための指定です。削らずに貼ってください。',
        '・更新版で誤答を変えました。すでにある10枚（第1回の6枚と第2回の問1〜4）は、新しい誤答が当てはまらない内容にしてあります。',
        '■ 4. アプリへの入れ方',
        '・作った .jpg を次のフォルダに入れるだけです：　public/toeic_listening_p1/',
        '・写真がまだ無い問題には「写真は準備中です」の枠が出ます。そのため、できた分から順に入れても大丈夫です。',
        '・いまは1枚ずつ別々に作るため、同じ人物でも顔が変わって構いません（問題ごとに独立した写真です）。',
    ])
    cover_foot(c, y)
    for r in range(1, 16):
        head = f'第{r:02d}回　Part 1（問1〜6）'
        doc.new_page(head, '点線枠の中だけを画像生成AIに貼り付け')
        for e in [x for x in entries if x['round'] == r]:
            draw_img_entry(doc, e, head)
    doc.finish()
    return doc.page


# ---------------------------------------------------------------- 音声プロンプト PDF
def aud_height(e: dict) -> float:
    n = len(wrap(e['audioText'], BOXW - 24 * mm - 6 * mm))
    return 5.5 * mm + max(n * LEAD + PAD * 2, 11 * mm) + 7 * mm


def draw_aud_entry(doc: Doc, e: dict, heading: str) -> None:
    c = doc.c
    if doc.y - aud_height(e) < FOOT_Y:
        doc.new_page(heading + '（つづき）', '点線枠の中だけを ElevenLabs に貼り付け')
    y = doc.y
    c.setFillColor(NAVY)
    c.setFont('ENB', 9.8)
    c.drawString(ML, y, e['audioFile'])
    fw = pdfmetrics.stringWidth(e['audioFile'], 'ENB', 9.8)
    c.setFillColor(GREY)
    mdraw(c, ML + fw + 3 * mm, y, f"{e['titleJa']} ｜ 1人（通常の読み上げ）", 7.8)
    c.setStrokeColor(BORDER)
    c.setLineWidth(0.7)
    c.rect(W - ML - 4 * mm, y - 0.4 * mm, 3.4 * mm, 3.4 * mm, stroke=1, fill=0)
    c.setFillColor(MUTED)
    mdraw(c, W - ML - 5.2 * mm, y, '収録済', 7.2, right=True)
    y -= 3.2 * mm
    chip_w = 21 * mm
    box_x = ML + chip_w + 2 * mm
    box_w = BOXW - chip_w - 2 * mm
    rows = wrap(e['audioText'], box_w - 6 * mm)
    h = max(len(rows) * LEAD + PAD * 2, 11 * mm)
    label, dark, light = SPK[e['speaker']]
    c.setFillColor(light)
    c.setStrokeColor(dark)
    c.setLineWidth(0.8)
    c.roundRect(ML, y - h, chip_w, h, 2 * mm, stroke=1, fill=1)
    c.setFillColor(dark)
    cy = y - h / 2
    mdraw(c, ML + chip_w / 2 - mwidth(e['speaker'], 12.5) / 2, cy + 0.6 * mm, e['speaker'], 12.5)
    c.setFont('ENB', 6.8)
    c.drawCentredString(ML + chip_w / 2, cy - 3.6 * mm, label)
    c.setFillColor(SOFT_BG)
    c.setStrokeColor(NAVY)
    c.setDash(3.5, 2.5)
    c.setLineWidth(1.0)
    c.roundRect(box_x, y - h, box_w, h, 2.2 * mm, stroke=1, fill=1)
    c.setDash()
    ty = y - PAD - FONT * 0.85
    for row in rows:
        draw_en(c, box_x + 3 * mm, ty, row, True)
        ty -= LEAD
    y -= h + 1.8 * mm
    c.setFillColor(MUTED)
    mdraw(c, ML, y - 2.2 * mm, f"（参考・枠の外）正解は {e['correctLabel']}　{e['correctEn']}", 7.4)
    doc.y = y - 6 * mm


def render_aud(total: int, buf, entries: list[dict]) -> int:
    doc = Doc(total, buf, 'ElevenLabs Eleven v4 収録用台本 TOEIC リスニング Part 1（全90本）', 'まなとび　TOEIC リスニング Part 1　ElevenLabs Eleven v4 収録用台本')
    c = doc.c
    y = cover_band(c, '音声プロンプト　TOEIC リスニング Part 1', '写真描写 全15回 × 6問 ＝ 90ファイル（ElevenLabs Eleven v4 ／ 1問＝1ファイル・ナレーター1人）')
    y -= 0
    c.setFillColor(NAVY)
    mdraw(c, ML, y, '■ 1. 声の割り当て（先に4つの声を決めて、お気に入り登録しておく）', 10.8)
    y -= 4 * mm
    rh = 10.5 * mm
    counts = {k: sum(e['speaker'] == k for e in entries) for k in SPK}
    for spk, gender, use in [(k, g, f'{a}。全90問のうち{counts[k]}問') for k, g, a in [('女1', '女性', 'アメリカ英語'), ('女2', '女性', 'イギリス英語'), ('男1', '男性', 'カナダ英語'), ('男2', '男性', 'オーストラリア英語')]]:
        label, dark, light = SPK[spk]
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
    y = cover_notes(c, y - 1.5 * mm, [
        '■ 2. 録り方',
        '・ElevenLabs の通常の読み上げ（Text to Speech）で、モデルは Eleven v4。各問の「話者」（女1・女2・男1・男2）の声を選び、点線枠の中をまるごと貼り付けて生成します。',
        '・1問＝1ファイル。見出しのファイル名（例 tpl_r01_p1_q1.mp3）で保存してください。話者チップ（女1・女2・男1・男2）と枠の外の「正解」は目印なので、コピーしません。',
        '■ 3. 台本の読み方（v4 向け）',
        '・形は「Number 1. Look at the picture marked number 1 in your test book. [long pause] A. … [pause] B. … [pause] C. … [pause] D. …」です。[pause] は短い間、[long pause] は長い間（色付きの文字）。v4 は SSML の <break> を読まないため、この書き方です。',
        '・選択肢の記号（A〜D）の順番は、アプリの正解位置どおりに並べてあります。台本の順番を入れ替えないでください（採点が合わなくなります）。',
        '・聞き取りやすさは Stability を高め（目安 0.7〜0.8）にして、90本で揃えてください。同じ原稿でも毎回少し違う読みになるので、2〜3テイク聞いて、いちばん聞き取りやすいものを採用してください。',
        '・タグが声に出して読まれてしまったときは、その行だけ作り直してください。間の長さは録音後に編集ソフトで調整できます。',
        '・発音は声で決まります。ElevenLabs の声の一覧で accent が American / British / Canadian / Australian の声を選んでください。速さは全員 1.0 で揃え、大げさな感情を付けず、4つの文を同じ調子で読ませます（正解だけ強調されるとばれます）。',
        '・採用前の確認：is being と has been、数（a / some）が聞き分けられるか。抜けや読み間違いがあれば作り直します。',
        '・以前の版の台本で録った音声がある場合は、選択肢が変わったので録り直してください。',
        '■ 4. アプリへの取り込み',
        '・録った .mp3 を1つのフォルダに入れて次を1行実行：　python3 scripts/toeic-listening-audio/import_mp3.py <MP3のフォルダ>',
        '・public/audio/toeic_listening/ にコピーされ、index.json が自動で更新されます。1回分ずつ追加しても動きます。録音前は、アプリが端末の音声読み上げで代わりに読みます。',
    ])
    cover_foot(c, y)
    for r in range(1, 16):
        head = f'第{r:02d}回　Part 1（問1〜6）'
        doc.new_page(head, '点線枠の中だけを ElevenLabs に貼り付け')
        for e in [x for x in entries if x['round'] == r]:
            draw_aud_entry(doc, e, head)
    doc.finish()
    return doc.page


def pdf_info(path: str) -> tuple[str, int]:
    raw = subprocess.run(['pdftotext', '-raw', path, '-'], capture_output=True, text=True, check=True).stdout
    info = subprocess.run(['pdfinfo', path], capture_output=True, text=True, check=True).stdout
    m = re.search(r'Pages:\s+(\d+)', info)
    return raw, int(m.group(1)) if m else 0


def verify(path: str, entries: list[dict], key: str, fname: str, expected: int) -> None:
    raw, pages = pdf_info(path)
    flat = re.sub(r'\s+', ' ', raw)
    missing = [e['trackId'] for e in entries if e[fname] not in flat or re.sub(r'\s+', ' ', e[key]).strip() not in flat]
    lig = [ch for ch in ('ﬁ', 'ﬂ', 'ﬀ', 'ﬃ', 'ﬄ') if ch in raw]
    print(f'[verify] {os.path.basename(path)} Pages={pages}(期待{expected}) 項目={len(entries)} 不一致={len(missing)} 合字={lig}')
    if missing:
        raise AssertionError(f'PDF 内で一致が確認できない: {missing[:6]}')
    if lig:
        raise AssertionError(f'合字が混入: {lig}')
    if pages != expected:
        raise AssertionError('ページ数不一致')


def build(path: str, render, entries: list[dict], key: str, fname: str) -> None:
    pages = render(99, io.BytesIO(), entries)
    with open(path, 'wb') as f:
        render(pages, f, entries)
    verify(path, entries, key, fname, pages)


def main() -> None:
    if not os.path.exists(MANIFEST):
        raise SystemExit(f'先に export-part1.mts を実行してください: {MANIFEST}')
    entries = json.load(open(MANIFEST, encoding='utf-8'))['entries']
    assert len(entries) == 90, f'90問必要ですが {len(entries)} 件'
    build(IMG_PDF, render_img, entries, 'imagePrompt', 'photoFile')
    build(AUD_PDF, render_aud, entries, 'audioText', 'audioFile')
    print(f'[build] {IMG_PDF}\n[build] {AUD_PDF}')


if __name__ == '__main__':
    main()
