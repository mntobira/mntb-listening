"""ガチャ「共通テスト予想問題」第1〜5回リスニングの音声用 台本PDF（役名つき）を作る。

  python3 scripts/gacha-prints/kyotsu_mock/build_script_ja.py
  → docs/kyotsu_gacha_audio/共通テスト予想_ガチャ第1-5回_リスニング音声台本.pdf と .txt

目的：ElevenLabs などで人が音声を作るときに、「誰の声か」を取り違えないための台本。
  ・英語の話し手は 1問の中で 男1・男2・女1・女2 のように分ける（4人の問題は 話し手1〜4 との対応表つき）
  ・日本語は「指示文アナウンス（JA-指示）」「問番号（JA-問番号）」を別の役にする
  ・英語の「Question: …」を読む人（Q読み）も別の役にする
台本は assets_plan.tracks() から取るので、問題を直したら作り直すだけで追従する。
"""
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import assets_plan as A  # noqa: E402
import render as R  # noqa: E402
import build_orders as BO  # noqa: E402
import l_flow as F  # noqa: E402
from reportlab.lib.units import mm  # noqa: E402
from reportlab.lib import colors  # noqa: E402
from reportlab.platypus import Paragraph, Spacer, Table, TableStyle, CondPageBreak  # noqa: E402
from reportlab.platypus.flowables import PageBreakIfNotEmpty as PageBreak  # noqa: E402

ROOT = HERE.parent.parent.parent
OUT_DIR = ROOT / 'docs' / 'kyotsu_gacha_audio'
NAME = '共通テスト予想_ガチャ第1-5回_リスニング音声台本'
P, E, st, grid, head, S = BO.P, BO.E, BO.st, BO.grid, BO.head, BO.S

ACC = {'uk': '英国英語', 'nn': '非母語話者（軽いなまり）', 'lec': '講義口調', 'us': ''}
JA_INSTR, JA_NO, Q_READER = 'JA-指示', 'JA-問番号', 'Q読み'

ROLE_ROWS = [
    ['役名', '誰が読むか', '何を読むか', '声の選び方'],
    [JA_INSTR, '日本語アナウンス（落ち着いた標準語）', '大問の指示文・場面の説明・冒頭と終わりの案内', 'Language: Japanese の声を1つ決め、全回で同じ声'],
    [Q_READER, '英語ナレーター', '「Question number 1.」「Listen again.」と第2問の「Question: …」', 'アメリカ英語・中立的なアナウンサー声。会話の登場人物とは別の声'],
    ['男1・男2', '英語の男性の話し手', '会話・講義・説明', '1つの問題の中では、男1と男2は声の高さ・年齢をはっきり変える'],
    ['女1・女2', '英語の女性の話し手', '会話・講義・説明', '1つの問題の中では、女1と女2は声の高さ・年齢をはっきり変える'],
]


def split_intro(t):
    """intro_ja を「指示文」と「問番号」に分ける（末尾の『問N。』『問N〜M。』が問番号）"""
    txt = t['intro_ja'].strip()
    m = re.search(r'(問\d+(?:〜\d+)?。)\s*$', txt)
    if not m:
        return txt, ''
    return txt[:m.start()].strip(), m.group(1)


def labelled(t):
    """トラックの話し手に 男1/女1/女2/男2 を振る。cast は登場順。戻り値: {原ラベル: (役名, 注)}"""
    cnt = {'男': 0, '女': 0}
    out = {}
    for sp, v in t['cast'].items():
        g = '女' if '女性' in v['who'] else '男'
        cnt[g] += 1
        note = ACC.get(v['accent'], '')
        m = re.search(r'(student|teacher|guide|lecturer)', v['who'])
        if m:
            note = ('・'.join(x for x in [{'student': '学生', 'teacher': '先生', 'guide': 'ガイド', 'lecturer': '講師'}[m.group(1)], note] if x))
        out[sp] = (f'{g}{cnt[g]}', note)
    return out


def instr_of(t):
    return split_intro(t)[0].strip()


def flow_text(t):
    names = []
    for st_ in F.steps(t, instr_of(t)):
        if st_[0] == 'sil':
            names.append(f'〔無音 {st_[1]:g}秒〕')
        else:
            names.append({'ja': 'JA-指示', 'q': 'Q読み', 'en': '英語'}[st_[0]])
    return ' → '.join(names)


def track_rows(t):
    """(役名, 注, 本文, 和訳) を読む順に並べる（2回目は「同じ音声」と書くだけ）"""
    lab = labelled(t)
    english = []
    for ln in t['lines']:
        if ln['speaker'] == 'Narrator':
            english.append((Q_READER, '英語', ln['text'], ln['ja']))
        else:
            role, note = lab[ln['speaker']]
            english.append((role, note, ln['text'], ln['ja']))
    rows, done = [], False
    for st_ in F.steps(t, instr_of(t)):
        if st_[0] == 'ja':
            rows.append((JA_INSTR, '', st_[1], ''))
        elif st_[0] == 'q':
            rows.append((Q_READER, '英語', st_[1], ''))
        elif st_[0] == 'en':
            if done:
                rows.append(('（くり返し）', '', '1回目と同じ英語音声をもう一度流す', ''))
            else:
                rows += english
            done = True
    return rows, lab


def track_block(t):
    rows, lab = track_rows(t)
    title = (f'<font name="JPB">{R.esc(t["label"])}</font>　→　<font name="EN">{t["file"]}</font>'
             f'　（英語は{t["times"]}回読み）')
    flow = Paragraph('<font name="JPB" size="8">つなぎ方</font>　' + R.esc(flow_text(t)), S('fl', fontSize=8.2, leading=11))
    body = []
    if len(lab) >= 2:
        cap = '　'.join(f'{sp} ＝ {role}' + (f'（{note}）' if note else '') for sp, (role, note) in lab.items())
        body.append([Paragraph('<font name="JPB" size="8">話し手</font>', st['tc']), Paragraph(R.esc(cap), S('cp', fontSize=8.2, leading=11))])
    elif lab:
        (sp, (role, note)), = lab.items()
        body.append([Paragraph('<font name="JPB" size="8">話し手</font>', st['tc']),
                     Paragraph(R.esc(f'{sp} ＝ {role}' + (f'（{note}）' if note else '')), S('cp', fontSize=8.2, leading=11))])
    if t['situation']:
        body.append([Paragraph('<font name="JPB" size="8">場面</font>', st['tc']),
                     Paragraph(R.esc(t['situation']) + '（問題冊子に印刷済み。読まない）', st['tc'])])
    for role, note, text, ja in rows:
        is_ja = role in (JA_INSTR, '（くり返し）')
        who = f'<font name="JPB">{R.esc(role)}</font>' + (f'<br/><font name="JP" size="7">{R.esc(note)}</font>' if note else '')
        cell = Paragraph(R.esc(text), S('jt', fontSize=9, leading=12.5)) if is_ja else E(text)
        body.append([Paragraph(who, S('sp3', fontSize=8.6, leading=11)), cell])
    tb = Table(body, colWidths=[24 * mm, R.W - 24 * mm])
    tb.setStyle(TableStyle([('BOX', (0, 0), (-1, -1), 0.6, R.BLACK),
                            ('LINEBELOW', (0, 0), (-1, -2), 0.25, colors.HexColor('#999999')),
                            ('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 3),
                            ('TOPPADDING', (0, 0), (-1, -1), 1.5), ('BOTTOMPADDING', (0, 0), (-1, -1), 2.5)]))
    return [Paragraph(title, st['ps']), flow, Spacer(1, 1.5 * mm), tb, Spacer(1, 3.5 * mm)]


def set_head_tail(n):
    return (''.join(x[1] for x in F.opening(n) if x[0] == 'ja'),
            ''.join(x[1] for x in F.closing() if x[0] == 'ja'))


def build_pdf(tr):
    n_tr = sum(len(v) for v in tr.values())
    n_lines = sum(len(t['lines']) for v in tr.values() for t in v)
    out = OUT_DIR / f'{NAME}.pdf'
    doc = R.make_doc(out, '共通テスト予想問題 第1〜5回 リスニング音声台本', '共通テスト予想問題　第1〜5回　リスニング音声台本')
    story = R.cover_story(
        '大学入学共通テスト 予想問題（ガチャ LR）第1回〜第5回　リスニング',
        '音声の台本\n（役名つき）',
        '日本語の案内・問番号・英語の問い読み・会話の話し手を、すべて別の役として書き分けた台本',
        [(f'{n_tr}', '音声トラック'), (f'{n_lines}', '英語の行'), ('5', '回'), ('約30分', '1回の通し')],
        ['**英語の話し手は、問題ごとに 男1・男2・女1・女2** と書く（同じ問題のなかで同じ性別が2人いるときは1と2）。4人が話す問題は、問題冊子の「話し手1〜4」「人名」との対応表を各トラックの先頭に付けた。',
         '**日本語は1役「JA-指示」**。問番号は本番と同じく英語で「Question number 8.」と Q読み が読む。',
         '**問番号・Listen again・「Question: …」は「Q読み」**。会話の登場人物とは別の声。',
         '各トラックの「つなぎ方」に、読む順と無音の長さを書いた。第1・2問は英語を2回流す（同じ音声を2回つなぐ）。'],
        [('1', '役と声の決め方'), ('2', '各回の冒頭・終わりの案内'), ('3', f'全{n_tr}トラックの台本（第1回〜第5回）'), ('4', '納品ファイル一覧')])

    story += head('1', '役と声の決め方')
    story += [grid(ROLE_ROWS, [22 * mm, 40 * mm, 54 * mm, R.W - 116 * mm], size=8.2), Spacer(1, 3 * mm),
              P('**英語の話し手の付け方**', 'h3'),
              P('・各トラックの先頭の「話し手」欄に、問題冊子の表記（話し手1、Mia、W、M、lecturer など）と役名の対応を書いた。', 'li'),
              P('・登場順に、男性は 男1→男2、女性は 女1→女2 と付ける。4人の問題（第4問B・第6問B）は、男女が2人ずつなら 男1・女1・男2・女2 のような並びになる。', 'li'),
              P('・かっこの注：英国英語・非母語話者（軽いなまり）・講義口調は、その声を選ぶ（声のなまりは英語に持ち込めないため）。学生・先生・ガイド・講師は役の説明。', 'li'),
              P('・会話に出てくる人名（Mia、Leo、Ken、Sarah など）の性別と、読む声の性別は必ず合わせる。台本の役名はすでに合わせてある。', 'li'),
              P('**無音の長さ**', 'h3')]
    rows = [['問', '英語の回数', '先読みの間', '1回目と2回目の間', '解答の間']]
    for label, m, times in [('第1問A', 1, 2), ('第1問B', 5, 2), ('第2問', 9, 2), ('第3問', 12, 1), ('第4問A 問18〜21', 18, 1),
                            ('第4問A 問22〜25', 22, 1), ('第4問B', 26, 1), ('第5問 問27〜32', 27, 1), ('第5問 問33', 33, 1),
                            ('第6問A', 34, 1), ('第6問B', 36, 1)]:
        rows.append([label, f'{times}回', f'{F.PREVIEW[m][1]}秒' if m in F.PREVIEW else '—',
                     f'{5 if m <= 4 else 4}秒' if times == 2 else '—', f'{F._answer(m)}秒'])
    story += [grid(rows, [36 * mm, 22 * mm, 26 * mm, 40 * mm, R.W - 124 * mm]),
              P(f'英語の音声は {F.EN_TEMPO} 倍の速さに落としてつなぐ。通しの長さは約29〜30分。', 'ps'), PageBreak()]

    story += head('2', '各回の冒頭・終わりの案内（JA-指示が読む）')
    rows = [['回', '冒頭（最初のトラックの前）', '終わり（最後のトラックの後）']]
    for n in A.SETS:
        h, tl = set_head_tail(n)
        rows.append([A.set_name(n), h, tl])
    story += [grid(rows, [16 * mm, 104 * mm, R.W - 120 * mm], size=8.6),
              Spacer(1, 2 * mm), P('冒頭のあとに4秒の無音を入れてから、第1問のトラックを始める。問題ごとの案内は各トラックの台本に書いた。通し音声は kyotsu_lN_full.mp3 とする。', 'ps'), PageBreak()]

    story += head('3', f'全{n_tr}トラックの台本')
    story.append(P('左の列が**役名**、右が**そのまま読む本文**。「場面」は問題冊子に印刷済みで読まない。日本語の訳は付けていない（読むのは英語の本文）。', 'ps'))
    for n in A.SETS:
        story += [R.bar(f'{A.set_name(n)}　リスニング（{len(tr[n])}トラック）'), Spacer(1, 2 * mm)]
        for t in tr[n]:
            story.append(CondPageBreak(min(80, 22 + 8 * len(t['lines'])) * mm))
            story += track_block(t)
        story.append(PageBreak())

    story += head('4', '納品ファイル一覧（チェック表）')
    rows = [['□', 'ファイル名', '内容']]
    for n in A.SETS:
        for t in tr[n]:
            rows.append(['□', t['file'], t['label']])
        rows.append(['□', f'kyotsu_l{n}_full.mp3', f'{A.set_name(n)} リスニング 通し'])
    story.append(grid(rows, [7 * mm, 62 * mm, R.W - 69 * mm], size=8))
    doc.build(story)
    return out


def build_txt(tr):
    out = OUT_DIR / f'{NAME}.txt'
    L = ['共通テスト予想問題（ガチャ）第1〜5回 リスニング 音声台本（役名つき）',
         '同梱PDFと同じ内容のテキスト版。役名：JA-指示／Q読み／男1・男2・女1・女2（問題ごと）', '']
    for n in A.SETS:
        h, tl = set_head_tail(n)
        L += ['=' * 60, f'{A.set_name(n)}', '=' * 60, f'[JA-指示] {h}', '[無音 4秒]', '']
        for t in tr[n]:
            rows, lab = track_rows(t)
            L += [f'■ {t["file"]}  {t["label"]}  英語{t["times"]}回読み', f'  つなぎ方: {flow_text(t)}']
            if lab:
                L.append('  話し手: ' + ' / '.join(f'{sp}＝{role}' + (f'（{note}）' if note else '') for sp, (role, note) in lab.items()))
            if t['situation']:
                L.append(f'  場面（読まない）: {t["situation"]}')
            for role, note, text, _ in rows:
                L.append(f'  [{role}{"・" + note if note else ""}] {text}')
            L.append('')
        L += [f'[JA-指示] {tl}', '']
    out.write_text('\n'.join(L), encoding='utf-8')
    return out


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    tr = {n: A.tracks(n) for n in A.SETS}
    pdf = build_pdf(tr)
    txt = build_txt(tr)
    print(pdf, R.pdf_pages(pdf), 'pages')
    print(txt)


if __name__ == '__main__':
    main()
