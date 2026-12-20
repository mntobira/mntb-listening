"""2027年1月 共通テスト 英語「完全予想問題」（第6回データ＝set6_*.py）の制作指示書を2冊作る。

  python3 scripts/gacha-prints/kyotsu_mock/build_orders_2027.py
  → .tmpwork/kyotsu2027_elevenlabs_v4.pdf   音声（ElevenLabs v4）の台本・声のキャスト・つなぎ方
  → .tmpwork/kyotsu2027_gazo_shijisho.pdf    画像生成（ChatGPT に貼るプロンプト）集

2冊は別ファイルとして渡す（ユーザーの指定）。既存の build_orders.py / build_orders_el.py の部品を使う。
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import assets_plan as A  # noqa: E402
import render as R  # noqa: E402
import build_orders as BO  # noqa: E402
import build_orders_el as BE  # noqa: E402
from reportlab.lib.units import mm  # noqa: E402
from reportlab.lib import colors  # noqa: E402
from reportlab.platypus import Paragraph, Spacer, KeepTogether, CondPageBreak  # noqa: E402
from reportlab.platypus.flowables import PageBreakIfNotEmpty as PageBreak  # noqa: E402

ROOT = HERE.parent.parent.parent
OUT_EL = ROOT / '.tmpwork' / 'kyotsu2027_elevenlabs_v4.pdf'
OUT_IMG = ROOT / '.tmpwork' / 'kyotsu2027_gazo_shijisho.pdf'
N = 6
NOTE = '　2027年1月 完全予想問題（全員プレゼント）'
P, E, st, grid, head, S = BO.P, BO.E, BO.st, BO.grid, BO.head, BO.S

# ───────── リーディングの図（第6回＝2027完全予想）─────────
# (大問, ファイルの短い名前, 入れる場所, 縦横比, 何を描くか, 注意)
R_FIGS_2027 = [
    ('第2問', 'youth_centre', 'ウェブサイト「Riverside Youth Centre」のタイトルの下（見出し画像）', '3:2',
     '川沿いの低いレンガ造りの青少年センターの外観。入口の前に自転車が数台、10代の若者が4〜5人おしゃべりしている。窓の中にテーブルと大きな画面がうっすら見える。',
     '特定の活動（料理・映画・クライミングなど）を強調しない（アンケートの答えのヒントになるため）。看板・文字・数字なし。'),
    ('第3問', 'night_hike', '体験談「Twenty Kilometres in the Dark」の本文の横', '3:2',
     '夜の森の細い道を、ヘッドライトをつけた若者たちが一列に歩いている。空に細い月と星。足もとに根っこや小石。',
     '人数は5〜6人。先頭が誰かは分からないように。文字・時計・地図は描かない。'),
    ('第4問', 'community_garden', 'ニュースレター「Our Garden Is Growing」のタイトルの下', '3:2',
     '学校の裏にある小さな花壇・菜園。木枠の花壇が3つ、じょうろ、手押し車、土を入れる生徒が2〜3人。奥にフェンスと、何も書かれていない掲示板。',
     '掲示板に文字を書かない。収穫物や花の種類は描き分けない（設問に関わるため）。'),
    ('第5問', 'heritage_town', 'チラシ「Harbour Town Heritage Weekend」のタイトルの右か下', '3:2',
     '古い港町の風景：石造りの古い税関の建物、時計塔、港に並ぶ小さな漁船、石畳の道を歩く観光客。ガイド役の若者が小さな旗を持っている。',
     '時刻・数字・建物の看板の文字は描かない。建物の数は3つまで。'),
    ('第6問', 'net_mender', '物語「The Net Mender\'s Hands」の本文の横', '3:2',
     '朝の漁港。年配の男性が大きな網をひざにかけ、木の針で繕っている。少し離れた防波堤に、10代の少女がスマートフォンを手に座り、こちらをちらりと見ている。',
     '網の結び目の細部は描きすぎない（物語の出来事の答えにならないように）。文字なし。'),
    ('第7問', 'teen_sleep', '記事「Why Teenagers Feel Sleepy in the Morning」の本文の横（スライドの図でも可）', '1:1',
     '夜の寝室。ベッドで眠る10代の人物、窓の外に月、ベッドの横の台に目覚まし時計（針と数字は描かず、文字盤は空白の円）。',
     '時刻がわかる絵にしない。スマートフォンやパソコンは描かない（「画面の光」が設問の論点のため）。'),
    ('第8問', 'crowded_street', '資料A（記事）の横', '3:2',
     '細い石畳の古い路地が観光客でいっぱい。スーツケースやカメラを持った人々の間を、買い物袋を持った住民の女性が抜けていく。',
     '看板・文字・数字なし。建物の窓にぶら下がる洗濯物など、住民の暮らしが分かる細部を少し入れる。'),
]


def reading_pics():
    """リーディングの4択イラスト（set6_r1.py などの 'pics'）"""
    from set6_r import READING
    R.number_marks(READING['parts'])
    out = []
    for p in READING['parts']:
        for s in p['sections']:
            for q in s['qs']:
                for b in q.get('pre', []):
                    if b[0] == 'pics':
                        qn = q['marks'][0]
                        out.append({'file': f'kyotsu2027_r_q{qn:02d}_pics.png', 'label': f'2027年 完全予想 リーディング {p["label"]} 問{qn}',
                                    'kind': 'choice', 'descs': b[1], 'prompt': q['prompt'], 'script': [], 'situation': ''})
    return out


# ───────── 画像生成プロンプトPDF ─────────
def build_images():
    lp = A.pics(N)
    rp = reading_pics()
    figs = [{'file': f'kyotsu2027_r_{part[1]}_{slug}.png', 'part': part, 'where': where, 'aspect': aspect, 'what': what, 'note': note,
             'label': f'2027年 完全予想 リーディング {part}'} for part, slug, where, aspect, what, note in R_FIGS_2027]
    total = len(lp) + len(rp) + len(figs)
    doc = R.make_doc(OUT_IMG, '2027完全予想問題 画像生成プロンプト集', '2027年1月 完全予想問題　画像生成プロンプト集', cover_note=NOTE)
    story = R.cover_story(
        '大学入学共通テスト　2027年1月実施に向けた完全予想問題（リーディング・リスニング）',
        '画像生成プロンプト集\n（ChatGPT に貼る指示）',
        f'選択肢のイラスト（2×2）{len(lp) + len(rp)}枚　＋　本文の挿絵・図 {len(figs)}枚　＝　全{total}枚\n問題冊子と同じ白黒の線画でそろえます',
        [(f'{len(lp)}', 'リスニングの絵'), (f'{len(rp)}', 'リーディングの絵'), (f'{len(figs)}', '挿絵・図'), (f'{total}', '合計')],
        ['**最初に「2 共通スタイル」を1回だけ貼る** → 「OK」と返ってきたら、3〜4章のプロンプトを**1枚ずつ**貼る。できた画像は、指定のファイル名で保存する。',
         '4択の絵は**1枚の画像を2×2に区切って**描いてもらう（左上＝①、右上＝②、左下＝③、右下＝④）。こちらで切り分けて、横一列に並べ、番号を入れる。',
         '絵・図は**答えのヒントにならない**ことが最優先。各プロンプトの「注意」は必ず守る。思った絵にならないときは「〇〇だけ直して、ほかはそのまま」と同じ会話で頼む。',
         '音声は別冊「音声の制作指示書（ElevenLabs v4）」。この冊子は画像だけです。'],
        [('1', '使い方と全体の流れ'), ('2', '画像の共通スタイル（最初に1回だけ貼る）'), ('3', f'リスニングの絵（4択）{len(lp)}枚'),
         ('4', f'リーディングの絵・挿絵・図 {len(rp) + len(figs)}枚'), ('5', '納品ファイル一覧（チェック表）')])

    story += head('1', '使い方と全体の流れ')
    story += [P('**手順**', 'h3'),
              P('① ChatGPT（画像生成が使えるプラン）で新しいチャットを開く。', 'li'),
              P('②「2 共通スタイル」の枠の中を貼る。「OK」と返ってきたら準備完了。', 'li'),
              P('③ 3章・4章のプロンプトを**1つずつ**貼る。できた画像をダウンロードして、ファイル名を指示どおりに変える。', 'li'),
              P('④ 20枚くらいでタッチがずれてきたら、新しいチャットで②からやり直す。', 'li'),
              P('⑤ できたファイルをまとめて zip にして、このチャットかハブに上げる。こちらで問題冊子 PDF に組み込む。', 'li'),
              Spacer(1, 2 * mm),
              P('**この問題について**', 'h3'),
              P('・本文・設問・解説はすべて書き下ろしの**オリジナル**です。大学入試センターの過去問の文章・図は使っていません。', 'li'),
              P('・現在の問題冊子 PDF は、絵の選択肢を**文章カード**（［絵］＋説明）で載せています。画像が届いたら、文章カードを実際の絵に差し替えます。', 'li'),
              P('・置き場所（こちらで組み込む場所）：public/prints/kyotsu_assets/img/（zip で渡してもらえれば、こちらで配置します）。', 'li'),
              PageBreak()]

    story += head('2', '画像の共通スタイル（最初に1回だけ貼る）')
    story += [BO.prompt_box(BO.STYLE), Spacer(1, 4 * mm), P('**うまくいかないときの直し方（同じチャットで送る）**', 'h3')]
    for t in ['「色がついています。白黒の線画だけにして、ほかはそのままで描き直してください。」',
              '「文字や数字が入っています。画像の中の文字をすべて消して描き直してください。」',
              '「右下の枠だけ、〇〇が△△になるように直してください。ほかの3つは変えないで。」',
              '「4つの枠の人物が別人に見えます。同じ髪型・同じ服装にそろえてください。」']:
        story.append(P('・' + t, 'li'))
    story.append(PageBreak())

    def chk_para(text):
        return Paragraph(R.en(text), S('chk', fontSize=8, leading=11, color=colors.HexColor('#333333')))

    story += head('3', f'リスニングの絵（4択）　全{len(lp)}枚')
    story.append(P('各プロンプトの下の「問い・台本」は**描く人の確認用**です（ChatGPT に貼らなくてよい）。正解の絵が台本どおりに見えるか、ほかの3枚と取り違えないかを確認してください。', 'ps'))
    story.append(Spacer(1, 2 * mm))
    for p in lp:
        chk = ('台本：' + ' / '.join(p['script'][:6]))[:520]
        if p['prompt']:
            chk = f'問い：{p["prompt"]}　' + chk
        story.append(KeepTogether([BO.prompt_box(BO.pics_prompt(p)), chk_para(chk), Spacer(1, 4 * mm)]))
    story.append(PageBreak())

    story += head('4', f'リーディングの絵・挿絵・図　全{len(rp) + len(figs)}枚')
    story.append(P('**4-1　選択肢のイラスト（2×2）**', 'h3'))
    for p in rp:
        story.append(KeepTogether([BO.prompt_box(BO.pics_prompt(p)), chk_para(f'設問：{p["prompt"]}'), Spacer(1, 4 * mm)]))
    story.append(P('**4-2　本文の挿絵・図**', 'h3'))
    story.append(P('本番のリーディングは、ウェブサイト・ブログ・チラシ・スライドに写真や図が入っています。下の場所に入れると本番に近い見た目になります。', 'ps'))
    story.append(Spacer(1, 2 * mm))
    for f in figs:
        story.append(KeepTogether([Paragraph(f'<font name="JPB">入れる場所：</font>{R.esc(f["where"])}', st['ps']), Spacer(1, 1),
                                   BO.prompt_box(BO.rfig_prompt(f)), Spacer(1, 4 * mm)]))
    story.append(PageBreak())

    story += head('5', '納品ファイル一覧（チェック表）')
    rows = [['□', 'ファイル名', '種類', '入る場所']]
    for p in lp:
        rows.append(['□', p['file'], '絵（2×2）', p['label']])
    for p in rp:
        rows.append(['□', p['file'], '絵（2×2）', p['label']])
    for f in figs:
        rows.append(['□', f['file'], '図', f['label'] + '　' + f['where'][:28]])
    story.append(grid(rows, [7 * mm, 72 * mm, 22 * mm, R.W - 101 * mm], size=8))
    doc.build(story)
    print(OUT_IMG, R.pdf_pages(OUT_IMG), 'pages', total, 'images')


# ───────── ElevenLabs v4 音声台本PDF ─────────
def build_audio():
    tr = A.tracks(N)
    n_tr = len(tr)
    chars = sum(len(x[2]) for t in tr for x in A.el_track(t))
    longest = max(sum(len(x[2]) for x in A.el_track(t)) for t in tr)
    doc = R.make_doc(OUT_EL, '2027完全予想問題 リスニング ElevenLabs v4 音声制作指示書', '2027年1月 完全予想問題 リスニング　音声の制作指示書（ElevenLabs v4）', cover_note=NOTE)
    story = R.cover_story(
        '大学入学共通テスト　2027年1月実施に向けた完全予想問題　リスニング',
        '音声の制作指示書\n（ElevenLabs・Eleven v4）',
        '声のキャスト・読み方のルール・全トラックの台本（そのまま貼れる形）\nアプリで1問ずつ作っても、付属スクリプトで一括作成してもよい',
        [(f'{n_tr}', '音声トラック'), (f'{len(A.EL_CAST)}', '声の役'), (f'約{chars}字', '英文（1回分）'), ('v4', 'モデル')],
        ['**モデル**は Eleven v4（API の model_id は `eleven_v4`）。2人以上が話す問題は **Dialogue（対話）** で1回に生成する。',
         '**最初に「2 声のキャスト」**で12の役に声を決める。イギリス英語・非母語話者の役は、必ずそのなまりの声を Voice Library から選ぶ（v4 は声のなまりを英語に持ち込まないため）。',
         '**台本の [ ] は音声タグ**（読まれない演技の指示）。そのまま貼ってよい。長い無音（先読み・解答時間）はつなぐときに入れる。',
         f'**一括で作るなら** `make_audio_el.py 6`（API キーと声の ID を入れて実行）。全{n_tr}トラックの作成・つなぎ合わせ・通し音声まで自動。'],
        [('1', '使い方（アプリで作る／API で一括）'), ('2', '声のキャスト（12役）'), ('3', '読み方のルールと設定'),
         ('4', f'全{n_tr}トラックの台本'), ('5', '納品ファイル一覧（チェック表）')])

    story += head('1', '使い方')
    story += [P('**A．ElevenLabs のアプリで1問ずつ作る**', 'h3'),
              P('① 「2 声のキャスト」の表どおり、Voice Library で声を12個選んで「My Voices」に追加する（役名をメモ）。', 'li'),
              P('② Text to Speech を開き、モデルを **Eleven v4** にする。1人で話す問題はそのまま、2人以上の問題は **Dialogue** に切り替える。', 'li'),
              P('③ 「4 台本」の1トラック分を、行ごとに声を選んで貼る（役名の声を使う）。[ ] のタグも一緒に貼る。Stability は 0.5 前後。', 'li'),
              P('④ 生成した英語の部分をダウンロードし、ファイル名どおりに保存。日本語の案内（JA の行）も同じように作る。', 'li'),
              P('⑤ 編集ソフトで「案内 →（先読み）→ 英語 →（2回読みは「もう一度読みます。」と同じ英語をもう一度）→ 解答の間」の順につなぐ。', 'li'),
              P('**B．API で一括作成（おすすめ）**', 'h3'),
              BO.prompt_box(['export ELEVENLABS_API_KEY=...（自分のキー）',
                             'cp scripts/gacha-prints/kyotsu_mock/el_voices.example.json scripts/gacha-prints/kyotsu_mock/el_voices.json',
                             '　→ el_voices.json を開き、役名ごとに選んだ声の voice_id を書く（Voice Library の声の「ID をコピー」）',
                             'python3 scripts/gacha-prints/kyotsu_mock/make_audio_el.py 6 --dry-run　← 台本・役・文字数の確認（課金なし）',
                             'python3 scripts/gacha-prints/kyotsu_mock/make_audio_el.py 6　← 2027完全予想の24トラック＋通し音声を作成',
                             f'出力：{A.ASSET_DIR}/audio/ に 1問ごとの mp3（kyotsu_l6_q01.mp3 〜 kyotsu_l6_q36-37.mp3 の{n_tr}本）と通し mp3（kyotsu_l6_full.mp3）'],
                            caption='▼ ターミナルで実行（ffmpeg が必要）'),
              Spacer(1, 2 * mm),
              P(f'・使う文字数は、英文が約{chars:,}字（最長のトラックでも約{longest}字で、2,000字以内なので1問＝1回の生成でよい）。日本語の案内は別に少し。2回読みは同じ音声を使い回すので、文字数は1回分。', 'li'),
              P('・料金はキーの持ち主の ElevenLabs のプラン（月の文字数枠）から引かれる。最新のプラン表で確認してください。', 'li'),
              P('・できた mp3 は zip で渡してもらえれば、こちらで音声つきの配布に組み込みます（現時点では**音声は未生成**です）。', 'li'),
              PageBreak()]

    story += head('2', f'声のキャスト（{len(A.EL_CAST)}役）')
    story += [P('Voice Library で、表のフィルター（Language・Accent・Gender・Age・Use case）を使って探す。試し聞きで「はっきり・落ち着いた・速すぎない」声を選ぶ。キャラクター声・ささやき声・ナレーション調すぎる声は避ける。', 'ps'),
              Spacer(1, 2 * mm),
              grid(BE.role_rows(), [16 * mm, 38 * mm, 68 * mm, R.W - 122 * mm], size=8.2), Spacer(1, 3 * mm),
              P('・**W_us と W_us2（M_us と M_us2）は声の高さ・年齢がはっきり違う2人**にする。同じ問題に同じ性別の話し手が2人出てくるときに使う。', 'li'),
              P('・**W_uk・M_uk** はイギリス（Southern English / RP）の声。**W_nn・M_nn** は英語を話すスペインやインドなどの声で、なまりは軽く、聞き取りやすいもの。', 'li'),
              P('・**JA** は日本語の声。問番号・指示文・「もう一度読みます。」だけを読む。', 'li'),
              PageBreak()]

    story += head('3', '読み方のルールと設定')
    for k, r in enumerate(A.EL_RULES, 1):
        story.append(P(f'{k}．{r}', 'li'))
    story += [Spacer(1, 2 * mm), P('**つなぎ方（無音の長さ）**', 'h3')]
    rows = [['大問', '読む回数', '先読みの間', '1回目と2回目の間', '解答の間']]
    for part in ['第1問', '第2問', '第3問', '第4問', '第5問', '第6問']:
        times = '2回' if part in ('第1問', '第2問') else '1回'
        rows.append([part, times, f'{A.PAUSE_PREVIEW[part]}秒' if part in A.PAUSE_PREVIEW else '—',
                     f'{A.PAUSE_REPEAT}秒＋「もう一度読みます。」' if times == '2回' else '—', f'{A.PAUSE_ANSWER[part]}秒'])
    story += [grid(rows, [22 * mm, 20 * mm, 26 * mm, 50 * mm, R.W - 118 * mm]), Spacer(1, 3 * mm),
              P('**この問題で特に注意すること**', 'h3'),
              P('・**第2問 問8〜11**：途中で言い直し（red→blue のような訂正）が入る設計。言い直しの前後に「…」で短い間を置き、**最後の発言が答え**になるよう自然に読む。', 'li'),
              P('・**第3問 問13・16**：条件が複数（曜日・金額）。数字ははっきり、早口にしない。', 'li'),
              P('・**第4問 問18〜21・22〜25**：選択肢が1つ余る（ダミー）作り。台本どおりにダミーには触れないか、「いない」と言うだけでよい。', 'li'),
              P('・**第5問 問27〜32**（約1,100字）は1回の生成に収まる最長トラック。段落の切れ目に [pause] を入れてよい。', 'li'),
              Spacer(1, 2 * mm),
              P('**よく使う音声タグ（必要なときだけ）**', 'h3'),
              grid([['タグ', '使う場面'],
                    ['[pause]', '講義や長いせりふの段落の切れ目（文中の短い間は「…」やカンマでよい）'],
                    ['[British accent]', 'イギリス英語の役（声もイギリスの声にする）'],
                    ['[light Spanish accent, speaking clearly and a little slowly]', '非母語話者の役（声もそのなまりの声にする）'],
                    ['[calm university lecturer, measured pace]', '第5問の講義'],
                    ['[neutral exam announcer]', '第2問の「Question: …」の読み手'],
                    ['（使わない）[excited] [laughs] [whispers] など', '試験音声には感情・効果音のタグは入れない']],
                   [70 * mm, R.W - 70 * mm]),
              PageBreak()]

    story += head('4', f'全{n_tr}トラックの台本')
    story.append(P('左の列が**役名**（2章の声）、右が**そのまま貼る本文**（[ ] は音声タグ）。「JA」は日本語の案内、「場面」は問題冊子に印刷済みで読まない。', 'ps'))
    story += [R.bar(f'2027年1月 完全予想問題　リスニング（{n_tr}トラック）'), Spacer(1, 2 * mm), P('**この問題で使う役**', 'h3'),
              grid(BE.usage_rows(N), [18 * mm, 50 * mm, R.W - 68 * mm]), Spacer(1, 3 * mm)]
    for t in tr:
        story.append(CondPageBreak(min(80, 20 + 8 * len(t['lines'])) * mm))
        story += BE.track_block(t)
    story.append(PageBreak())

    story += head('5', '納品ファイル一覧（チェック表）')
    rows = [['□', 'ファイル名', '内容']]
    for t in tr:
        rows.append(['□', t['file'], t['label']])
    rows.append(['□', f'kyotsu_l{N}_full.mp3', '2027年1月 完全予想問題 リスニング 通し'])
    story.append(grid(rows, [7 * mm, 62 * mm, R.W - 69 * mm], size=8))
    doc.build(story)
    print(OUT_EL, R.pdf_pages(OUT_EL), 'pages', n_tr, 'tracks', chars, 'chars')


if __name__ == '__main__':
    OUT_EL.parent.mkdir(exist_ok=True)
    build_images()
    build_audio()
