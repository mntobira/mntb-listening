"""リスニング問題冊子の紙面。2025・2026年度の本試験・追試験の割り付けに合わせる。
1A は2問で1ページ／1B・第2問は1問1ページ（2×2の大きな絵）／第3問は3問で1ページ／第4〜6問は活動ごとに改ページ。
区切りごとにページ下へ「これで第○問は終わりです。」を置く。"""
import re
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, Spacer, Table, TableStyle, Flowable, PageBreak
import render as R

END_H = 16 * mm


class End(Flowable):
    """残りの高さを使い切り、ページのいちばん下に枠つきの一文を置く"""
    def __init__(self, text, arrow=False):
        super().__init__(); self.text = text; self.arrow = arrow

    def wrap(self, aw, ah):
        self.aw, self.h = aw, max(ah - 1, END_H)
        return aw, self.h

    def draw(self):
        c = self.canv
        w = 100 * mm; x = (self.aw - w) / 2
        c.setStrokeColor(R.BLACK); c.setLineWidth(0.8)
        if self.arrow:
            p = c.beginPath()
            p.moveTo(x, 2); p.lineTo(x + w - 6 * mm, 2); p.lineTo(x + w, 2 + 5.5 * mm)
            p.lineTo(x + w - 6 * mm, 2 + 11 * mm); p.lineTo(x, 2 + 11 * mm); p.close()
            c.drawPath(p)
        else:
            c.rect(x, 2, w, 11 * mm)
        c.setFillColor(R.BLACK); c.setFont('JM', 11)
        c.drawCentredString(self.aw / 2, 2 + 4 * mm, self.text)


class Paper(Flowable):
    """右下の角を折った用紙の枠（ワークシート）"""
    def __init__(self, flows):
        super().__init__()
        self.t = Table([[f] for f in flows], colWidths=[R.W - 8 * mm])
        self.t.setStyle(TableStyle([('LEFTPADDING', (0, 0), (-1, -1), 6), ('TOPPADDING', (0, 0), (-1, -1), 1),
                                    ('BOTTOMPADDING', (0, 0), (-1, -1), 1)]))

    def wrap(self, aw, ah):
        self.th = self.t.wrap(R.W - 8 * mm, ah)[1]
        return R.W, self.th + 14 * mm

    def draw(self):
        c = self.canv
        w, h, f = R.W, self.th + 14 * mm, 9 * mm
        c.setStrokeColor(R.BLACK); c.setLineWidth(0.9)
        p = c.beginPath()
        p.moveTo(0, 0); p.lineTo(w - f, 0); p.lineTo(w, f); p.lineTo(w, h); p.lineTo(0, h); p.close()
        c.drawPath(p)
        c.lines([(w - f, 0, w - f, f), (w - f, f, w, f)])
        self.t.drawOn(c, 4 * mm, 9 * mm)


def J(text):
    return Paragraph(R.ml(text), R.st['ja'])


def boxed_markers(text):
    """( 27 ) を本番と同じ四角い解答番号にする"""
    return re.sub(r'\(\s*(\d+)\s*\)', lambda m: R.mark_box(int(m.group(1))), R.en(text))


def marks_of(q):
    return '&nbsp;&nbsp;'.join(R.mark_box(m) for m in q['marks'])


def q_head(q, text='', bold=False):
    body = f'<font name="ENB">{R.en(text)}</font>' if bold else (R.en(text) if text else '')
    return Paragraph(f'<font name="JPB">問 {q["no"]}</font>　{body}　{marks_of(q)}', R.st['q'])


def vertical(items, gap=3.5):
    t = Table([[Paragraph(f'<font name="JM">{R.MARKS[i]}</font>&nbsp;&nbsp;&nbsp;{R.en(c)}', R.st['ch'])] for i, c in enumerate(items)],
              colWidths=[R.W - 12 * mm], hAlign='RIGHT')
    t.setStyle(TableStyle([('LEFTPADDING', (0, 0), (-1, -1), 0), ('TOPPADDING', (0, 0), (-1, -1), gap),
                           ('BOTTOMPADDING', (0, 0), (-1, -1), gap), ('VALIGN', (0, 0), (-1, -1), 'TOP')]))
    return t


def pictures(q):
    """2×2の絵。縦長の絵はページに収まる幅にする"""
    out = []
    for b in q.get('pre', []):
        if b[0] == 'img':
            pr = b[3].get('pratio', 2 / 3)
            w = R.W if pr <= 1 else 100 * mm
            out.append(R.ImgFig(b[1], w, quad=True, cols=2, pratio=pr, cross=True))
        else:
            out += R.render_block(b)
    return out


def table(rows, widths, row_h=None):
    t = Table([[Paragraph(R.en(c), R.st['ch']) for c in r] for r in rows], colWidths=widths,
              rowHeights=[row_h] * len(rows) if row_h else None, hAlign='CENTER')
    t.setStyle(TableStyle([('GRID', (0, 0), (-1, -1), 0.6, R.BLACK), ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                           ('BACKGROUND', (0, 0), (-1, 0), R.GRAY)]))
    return t


def graph_grid(graphs):
    cells = []
    for i, (title, cats, vals) in enumerate(graphs):
        d = R.fig_bar(title='', cats=cats, series=[vals], maxv=max(vals) * 1.2, width=R.W / 2 - 4 * mm, height=50 * mm)
        cells.append([Paragraph(f'<font name="JM">{R.MARKS[i]}</font>&nbsp;<font size="8.2">{R.en(title)}</font>', R.st['ch']), d])
    t = Table([cells[:2], cells[2:]], colWidths=[R.W / 2] * 2)
    t.setStyle(TableStyle([('GRID', (0, 0), (-1, -1), 0.6, R.BLACK), ('VALIGN', (0, 0), (-1, -1), 'TOP')]))
    return t


def split_choices(line):
    return [x.strip() for x in re.split(r'[①②③④⑤⑥⑦⑧⑨]', line) if x.strip()]


# ───────── 大問ごと ─────────
def p1a(s):
    out = []
    for i, q in enumerate(s['qs']):
        if i and i % 2 == 0:
            out.append(PageBreak())
        out += [q_head(q), Spacer(1, 3 * mm), vertical(q['choices'], 4.5), Spacer(1, 16 * mm)]
    return out


def p_pictures(s, situation):
    out = []
    for i, q in enumerate(s['qs']):
        if i:
            out.append(PageBreak())
        out.append(q_head(q))
        if situation and q.get('situation'):
            out.append(J(q['situation'].split('（')[0]))
        out += [Spacer(1, 6 * mm)] + pictures(q)
    return out


def p3(s):
    out = []
    for i, q in enumerate(s['qs']):
        if i and i % 3 == 0:
            out.append(PageBreak())
        head = Paragraph(f'<font name="JPB">問 {q["no"]}</font>　{R.ml(q["situation"].split("（")[0])}', R.st['q'])
        ask = Paragraph(f'<font name="ENB">{R.en(q["prompt"])}</font>　{marks_of(q)}', R.S('ask', font='EN', fontSize=10.5, leading=17, leftIndent=8 * mm))
        out += [head, Spacer(1, 2 * mm), ask, Spacer(1, 1 * mm), vertical(q['choices'], 2), Spacer(1, 8 * mm)]
    return out


def p4_chart(s):
    q = s['qs'][0]
    out = []
    for b in s['blocks']:
        if b[0] == 'bar':
            out += R.render_block(b) + [Spacer(1, 4 * mm)]
        else:
            out += [vertical(split_choices(b[1])), Spacer(1, 6 * mm)]
    slots = '　　'.join(f'( {m} ) → {R.mark_box(m)}' for m in q['marks'])
    return out + [Paragraph(f'<font name="JPB">問 {q["no"]}</font>　　{slots}', R.st['q'])]


def p4_table(s):
    out = []
    for b in s['blocks']:
        if b[0] == 'table':
            rows = [b[1][0]] + [[r[0], re.sub(r'\D', '', r[1])] for r in b[1][1:]]
            t = Table([[Paragraph(R.en(c) if not (i and j) else R.mark_box(int(c)), R.st['ch']) for j, c in enumerate(r)] for i, r in enumerate(rows)],
                      colWidths=[50 * mm, 60 * mm], rowHeights=[11 * mm] * len(rows))
            t.setStyle(TableStyle([('GRID', (0, 0), (-1, -1), 0.6, R.BLACK), ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'), ('BACKGROUND', (0, 0), (-1, 0), R.GRAY)]))
            out += [t, Spacer(1, 8 * mm)]
        else:
            out.append(vertical(split_choices(b[1])))
    return out


def p4b(s):
    q = s['qs'][0]
    cond = next(b[1][0][1] for b in s['blocks'] if b[0] == 'box')
    conds = [J(x.strip()) for x in re.split(r'(?=[BC]\. )', cond)]
    rows = [['', 'Condition A', 'Condition B', 'Condition C']] + [[f'{R.MARKS[i]}  {c}', '', '', ''] for i, c in enumerate(q['choices'])]
    return [J('**条件**'), R.boxed(conds), Spacer(1, 8 * mm), table(rows, [57 * mm] + [27 * mm] * 3, 11 * mm), Spacer(1, 10 * mm),
            Paragraph(f'<font name="JPB">問 {q["no"]}</font>　<font name="ENB">You are most likely to choose</font>　{marks_of(q)}<font name="ENB">.</font>', R.st['q'])]


def worksheet(blocks):
    flows = []
    for b in blocks:
        for bb in (b[1] if b[0] == 'box' else [b]):
            if bb[0] == 'pl':
                flows += [Paragraph(boxed_markers(bb[1]), R.st['enl']), Spacer(1, 4 * mm)]
            elif bb[0] == 'table':
                t = Table([[Paragraph(boxed_markers(c), R.st['ch']) for c in r] for r in bb[1]], colWidths=[50 * mm, 72 * mm], rowHeights=[11 * mm] * len(bb[1]))
                t.setStyle(TableStyle([('GRID', (0, 0), (-1, -1), 0.6, R.BLACK), ('VALIGN', (0, 0), (-1, -1), 'MIDDLE')]))
                flows.append(t)
    return Paper(flows)


def p5_lecture(s):
    q27, q28, q32 = s['qs']
    out = [J('**ワークシート**'), Spacer(1, 2 * mm), worksheet(s['blocks']), PageBreak()]
    for q in (q27, q28):
        if q['prompt']:
            out.append(q_head(q, q['prompt'].split('\n')[0].replace('options', 'options') , False))
        else:
            out.append(q_head(q))
        out += [Spacer(1, 2 * mm), vertical(q['choices'], 2.5), Spacer(1, 9 * mm)]
    out += [End('第5問はさらに続きます。', arrow=True), PageBreak()]
    ab = any('発言' in c for c in q32['choices'])
    if ab:
        out += [J(f'**問 {q32["no"]}**　二人の学生の発言を聞き、それぞれが講義の内容と一致するかどうかについて、最も適切なものを一つ選びなさい。次の表にメモを取ってもかまいません。'),
                Spacer(1, 2 * mm), Paragraph(marks_of(q32), R.st['q']), Spacer(1, 6 * mm), vertical(q32['choices']), Spacer(1, 10 * mm),
                table([['', '講義の内容と一致する', '一致しない'], ['Aの発言', '', ''], ['Bの発言', '', '']], [35 * mm, 50 * mm, 35 * mm], 12 * mm)]
    else:
        out += [q_head(q32, q32['prompt'], True), Spacer(1, 2 * mm), vertical(q32['choices'])]
    return out


def p5_graph(s):
    q = s['qs'][0]
    out = [J(s['instr']), Spacer(1, 3 * mm)]
    for b in s['blocks']:
        out += R.render_block(b)
    prompt = q['prompt'] or 'Which is the most appropriate statement based on the lecture, the conversation and the graph?'
    return out + [Spacer(1, 6 * mm), q_head(q, prompt, True), Spacer(1, 2 * mm), vertical(q['choices'])]


def p6(s):
    out = []
    if 'graphs' in s:
        q36, q37 = s['qs']
        names = [['', 'Aiko', 'Ben', 'Carlos'], ['memo', '', '', '']]
        out += [table(names, [25 * mm, 37 * mm, 37 * mm, 37 * mm], 14 * mm), Spacer(1, 8 * mm),
                J(f'**問 {q36["no"]}**　{q36["prompt"]}'), Paragraph(marks_of(q36), R.st['q']), Spacer(1, 2 * mm), vertical(q36['choices']), PageBreak(),
                J(f'**問 {q37["no"]}**　{q37["prompt"]}'), Paragraph(marks_of(q37), R.st['q']), Spacer(1, 4 * mm), graph_grid(s['graphs'])]
        return out
    for q in s['qs']:
        out += [q_head(q, q['prompt'], True), Spacer(1, 2 * mm), vertical(q['choices']), Spacer(1, 9 * mm)]
    return out


def question_pages(data, marks):
    story = [Paragraph('<font name="JPB">英語（リスニング）</font>', R.S('lt', font='JPB', fontSize=13, leading=18)),
             Paragraph(f'（解答番号　1　〜　{marks}）', R.st['jas']), Spacer(1, 5 * mm)]
    secs = [(pi, p, s, (s.get('tag') or '')[:1]) for pi, p in enumerate(data['parts'], 1) for s in p['sections']]
    seen = set()
    for i, (pi, p, s, letter) in enumerate(secs):
        if i:
            story.append(PageBreak())
        if pi not in seen:
            seen.add(pi)
            story += [R.bar(f'{p["label"]}　（配点　{p["pts"]}）　音声は{s["times"]}回流れます。'), Spacer(1, 3 * mm)]
        first = s['qs'][0]['marks'][0]
        kinds = [b[0] for b in s.get('blocks', [])]
        if pi in (1, 2, 3):
            if letter:
                story.append(Paragraph(f'<font name="JPB">{letter}</font>', R.st['h3']))
            story += [J(s['instr']), Spacer(1, 6 * mm)]
        elif pi == 4:
            if first != 22:
                story.append(Paragraph(f'<font name="JPB">{letter}</font>', R.st['h3']))
            story += [R.boxed([J(s['instr'])]), Spacer(1, 6 * mm)]
        elif pi == 5:
            if 'box' in kinds:
                story += [R.boxed([J('**状況**'), J(s['instr'])]), Spacer(1, 6 * mm)]
        else:
            story += [Paragraph(f'<font name="JPB">{letter}</font>', R.st['h3']), R.boxed([J('**状況**'), J(s['instr'])]), Spacer(1, 7 * mm)]
        if pi == 1:
            story += p1a(s) if letter == 'A' else p_pictures(s, False)
        elif pi == 2:
            story += p_pictures(s, True)
        elif pi == 3:
            story += p3(s)
        elif pi == 4:
            story += p4b(s) if letter == 'B' else p4_chart(s) if 'bar' in kinds else p4_table(s)
        elif pi == 5:
            story += p5_lecture(s) if 'box' in kinds else p5_graph(s)
        else:
            story += p6(s)
        nxt = secs[i + 1] if i + 1 < len(secs) else None
        if not nxt or nxt[0] != pi or (pi in (1, 4, 6) and nxt[3] != letter):
            story.append(End(f'これで{p["label"]}{letter if pi in (1, 4, 6) else ""}は終わりです。'))
        elif pi == 5:
            story.append(End('第5問はさらに続きます。', arrow=True))
    story.append(PageBreak())
    return story
