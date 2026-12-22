"""2027年完全予想リスニング 改訂版（本番2025・2026年度の形式と英文量に合わせる）。
録り直し音声が届くまで配布版（set6_l.py）は差し替えない。問題と台本はこのファイルが唯一の元データ。"""
import copy
from set6_l1 import P1 as _P1, P2 as _P2, P3 as _P3
from set6_l2 import P4 as _P4, P5 as _P5, P6 as _P6

P1, P2, P3, P4 = (copy.deepcopy(x) for x in (_P1, _P2, _P3, _P4))

# 第1問B：問8（3点×4）
for q in P1['sections'][1]['qs']:
    q['pts'] = 3
P1['sections'][1]['qs'].append({'no': 8, 'prompt': '', 'pts': 3, 'ans': 2, 'nchoices': 4,
    'pre': [('img', 'kyotsu2027_l_q08new_pics', 138, {'quad': True, 'cols': 2})],
    'script': [('W', "I've put my pen in the cup, and the cup is on the closed book.", 'ペンはカップに入れて、カップは閉じた本の上に置いたよ。')],
    'ex': ['ペン＝カップの中／カップ＝閉じた本の上 → ②。']})

# 第2問：旧問8を外して 問9〜11（4点×3）
P2['sections'][0]['qs'] = P2['sections'][0]['qs'][1:]
for q, ans in zip(P2['sections'][0]['qs'], (4, 1, 3)):
    q['pts'] = 4
    q['situation'] = q['situation'].split('（')[0]

# 第4問A（問18〜21）：英文を本番並み（約85語）に
a = P4['sections'][0]
a['blocks'][0][1].update(series=[[7, 17, 2, 14]], maxv=18, step=2)
a['script'] = [('M (teacher)',
    "Here are the results of our survey on how students come to school. We asked forty students. Before the survey, I expected buses to be the most popular choice, but I was wrong. Bicycles came first. The bus was second, chosen by three fewer students than bicycles. As for the train, only half as many students use it as use the bus. Walking was the least common, with just a couple of students. Finally, although parents sometimes drive their children on rainy days, nobody usually comes by car.",
    '通学方法の調査結果です。40人に聞きました。調査前はバスがいちばん多いと思っていましたが、違いました。1位は自転車でした。2位はバスで、自転車より3人少ない結果です。電車を使う人はバスの半分だけです。徒歩はいちばん少なく、2人ほどです。雨の日は保護者が車で送ることもありますが、ふだん車で来る人はいません。')]
q = a['qs'][0]; q['pts'] = 4; q['score'] = 'all'; q['ans'] = [3, 2, 4, 1]; q['ans_text'] = '③・②・④・①'
q['ex'] = ['自転車＝1位（17）、バス＝3人少ない（14）、電車＝バスの半分（7）、徒歩＝最少（2）。車は使わない。']

# 第4問A（問22〜25）：音声は現行のまま。本番と同じ六択に
b = P4['sections'][1]
b['blocks'][1] = ('pl', '①  Robot building　　②  Interview practice　　③  Writing a CV\n④  Talking with graduates　　⑤  Visiting a laboratory　　⑥  Writing business emails')
b['qs'][0]['nchoices'] = 6

# 第4問B（問26）：約180語に
c = P4['sections'][2]
c['script'] = [
 ('1 (W)', "I go to the Community Centre a lot. It doesn't close until nine, and you can charge your computer wherever you sit. The only thing is that a children's dance class practises next door three evenings a week, so I usually bring headphones to block out the music.",
  'コミュニティセンターによく行きます。閉館は9時で、どの席でもパソコンを充電できます。ただ、週3回、夕方に隣で子どものダンス教室があるので、ふだんは音楽を遮るためにヘッドホンを持って行きます。'),
 ('2 (M, British)', "My favourite is the City Library. People used to chat on the second floor, but since it was renovated, that whole floor has been for silent study. Every desk has its own power socket. It used to close at six, but now you can stay until eight.",
  'お気に入りは市立図書館です。以前は2階でおしゃべりする人がいましたが、改装してからはその階全体が私語禁止の自習用です。どの机にも専用のコンセントがあります。以前は6時閉館でしたが、今は8時までいられます。'),
 ('3 (W, non-native)', "Have you tried Café Luna? It's surprisingly peaceful, because they don't play any music and phone calls aren't allowed. It stays open until ten. If you need to charge your phone, though, get there early, as only the few seats by the window have outlets.",
  'カフェ・ルナは試した？ 音楽を流さず通話も禁止なので、意外と落ち着いています。10時まで開いています。ただ、充電したいなら早く行って。コンセントがあるのは窓際の数席だけです。'),
 ('4 (M)', "I recommend our school library. You can hear a pin drop in there, and they've just added outlets to all the desks. It's open until eight during exam weeks, which is great, but for the rest of the year the doors are locked at five, so keep that in mind.",
  '学校の図書館がおすすめです。針の落ちる音が聞こえるほど静かで、全部の机にコンセントが付きました。試験期間は8時まで開いていますが、それ以外は5時に施錠されるので気をつけて。')]
c['qs'][0]['ex'] = ['① 隣のダンス教室の音楽（A×）。③ コンセントは窓際だけ（C×）。④ ふだんは5時まで（B×）。② は静か・8時まで・全席コンセント。']

LECTURE = [
 ('W (lecturer)', "Think about the last time you bought a drink or a sandwich. How long did you keep the container? Probably only a few minutes. Yet plastic packaging, which is found in almost every shop and kitchen today, can remain in the environment for hundreds of years. Today I'd like to introduce a material that might help: seaweed.",
  '最後に飲み物やサンドイッチを買ったときを思い出してください。容器を持っていたのはせいぜい数分でしょう。ところが、今やほとんどの店や台所にあるプラスチック包装は、何百年も環境に残ることがあります。今日は役に立つかもしれない素材、海藻を紹介します。'),
 ('', "Most of us think of seaweed as food, but researchers are now looking at it in a different way. One reason is its speed of growth. Under good conditions, some of the largest kinds can grow about fifty centimetres in a single day. Another reason is that seaweed farming needs no fresh water, no fertiliser and no farmland. The plants simply take in sunlight and the nutrients already in the sea.",
  '海藻は食べ物と思われがちですが、研究者は別の見方をしています。理由の一つは成長の速さです。条件がよければ、大型の種類には1日に約50センチ伸びるものもあります。また、海藻の養殖には真水も肥料も農地も要りません。日光と海の栄養を取り込むだけです。'),
 ('', "Several companies have used seaweed to make small cups, thin films and bags. Unlike ordinary plastic, these break down naturally within a few weeks, and some of them can even be eaten. At one sports event, for example, runners were given drinks in small seaweed pouches, which left almost no rubbish on the streets.",
  '海藻で小さなカップや薄いフィルム、袋を作った会社もあります。普通のプラスチックと違い数週間で自然に分解し、食べられるものもあります。あるスポーツ大会では小さな海藻の袋で飲み物が配られ、道にはほとんどごみが残りませんでした。'),
 ('', "However, seaweed packaging is not ready to replace plastic. First, it costs considerably more to produce, mainly because the factories are still small. Second, it is easily damaged by water. It becomes soft and may break, so it cannot be used to store most drinks for a long time.",
  'しかし、まだプラスチックの代わりにはなれません。第一に、主に工場が小さいため製造費がかなり高いこと。第二に、水で傷みやすいことです。柔らかくなって破れることがあり、ほとんどの飲み物は長く保存できません。'),
 ('', "Many countries are now planning larger seaweed farms. These could create jobs in coastal towns and bring prices down. Still, we should be careful. Very large farms may block sunlight from reaching the plants below and change the places where fish live. Seaweed is promising, but it is not a magic solution. It will work best if we also reduce the amount of packaging we use.",
  '多くの国がより大きな養殖場を計画しています。沿岸の町に仕事を生み、価格を下げる可能性があります。それでも注意が必要です。巨大な養殖場は下の植物に届く日光を遮り、魚のすみかを変えるかもしれません。海藻は有望ですが魔法の解決策ではありません。包装そのものを減らすことと合わせてこそ効果があります。')]
STATEMENTS = [
 ('Student A', "Seaweed farming requires both farmland and fresh water, just like growing vegetables.", '海藻の養殖には、野菜作りと同じく農地と真水の両方が必要だ。'),
 ('Student B', "Seaweed can help, but using less packaging is still important.", '海藻は役立つが、包装を減らすことも大切だ。')]
TALK33 = [
 ('May', "This graph shows the price of one seaweed cup. It's fallen every year. At this rate, seaweed cups will soon replace plastic ones.", 'このグラフは海藻カップ1個の値段ね。毎年下がっている。この調子ならすぐプラスチックに取って代わるわ。'),
 ('Joe', "I'm not so sure. A plastic cup still costs only three pence, and the lecturer mentioned another problem besides the price.", 'そうかな。プラスチックのカップはまだたった3ペンスだし、講師は値段のほかにも問題を挙げていたよ。'),
 ('May', "You mean what happens when they get wet?", 'ぬれたときのこと？'),
 ('Joe', "Exactly. Becoming cheaper doesn't make them suitable for everything.", 'そう。安くなっても、何にでも使えるわけじゃない。')]

P5 = {'label': '第5問', 'title': '講義', 'pts': 16, 'tips': [], 'sections': [
 {'times': 1, 'blocks': [('box', [('pl', '**Seaweed: A New Material**'), ('pl', 'Some kinds of seaweed ( 27 ).'),
   ('pl', '**Plastic packaging today**\n・It is ( 28 ) in shops and kitchens.'),
   ('pl', '**Seaweed packaging**\n・Seaweed farming needs no fresh water or farmland.\n・Many products are ( 29 ).\n・Problems: they are ( 30 ) to make and ( 31 ) when wet.')])],
  'script': LECTURE + STATEMENTS, 'qs': [
   {'no': 27, 'prompt': '', 'pts': 4, 'ans': 2,
    'choices': ['grow at the same speed all over the world', 'can grow about half a metre a day', 'grow well only with fertiliser', 'grow more slowly than most land plants'],
    'ex': ['about fifty centimetres in a single day → half a metre。②。']},
   {'no': 28, 'prompt': '', 'pts': 2, 'score': 'pairs', 'ans': [5, 1, 3, 4],
    'choices': ['biodegradable', 'cheap', 'costly', 'fragile', 'widespread', 'waterproof'],
    'ex': ['28 found in almost every shop ＝ widespread。29 break down naturally ＝ biodegradable。30 costs more ＝ costly。31 easily damaged by water ＝ fragile。']},
   {'no': 32, 'prompt': '', 'pts': 4, 'ans': 2,
    'choices': ['Aの発言のみ一致する', 'Bの発言のみ一致する', 'どちらの発言も一致する', 'どちらの発言も一致しない'],
    'ex': ['A は「農地も真水も不要」に反する。B は最後の一文と一致する。']}]},
 {'times': 1, 'blocks': copy.deepcopy(_P5['sections'][1]['blocks']), 'script': TALK33, 'qs': [
   {'no': 33, 'prompt': '', 'pts': 4, 'ans': 4,
    'choices': ['Seaweed cups are now cheaper than plastic ones, so they can easily replace them.',
                'The price of seaweed cups has fallen because they are no longer damaged by water.',
                'Plastic cups have become more expensive, while seaweed cups have stayed the same price.',
                'Although seaweed cups have become cheaper, their price and weakness in water still limit their use.'],
    'ex': ['グラフは値下がりを示すが、2024年も4ペンス＞3ペンス。水に弱い問題も残る → ④。']}]}]}

TALK6A = [
 ('Kenji', "Lily, I noticed you still use a paper notebook. Isn't that slow? I've started typing everything on my laptop.", 'Lily、まだ紙のノートを使っているんだね。遅くない？ ぼくは全部パソコンで打ち始めたよ。'),
 ('Lily', "It is slower, but that's the point. When I type, I copy the teacher's words without thinking. With a pen, I have to decide what really matters.", '遅いけど、そこが大事なの。打つと先生の言葉を考えずに写してしまう。ペンだと何が本当に大切か決めないといけない。'),
 ('Kenji', "I see what you mean, but I can search my files in seconds. With notebooks, I can never find anything.", 'わかるけど、ファイルは数秒で検索できる。ノートだと何も見つからないんだ。'),
 ('Lily', "That's true. I spent half an hour looking for one page last week.", 'それはそうね。先週は1ページを探すのに30分かかったわ。'),
 ('Kenji', "See? And my handwriting is so bad that I can't read it later.", 'でしょ？ それに字が汚くて後で読めないし。'),
 ('Lily', "Well, what about diagrams? In science class, they're much easier to draw by hand.", 'でも図は？ 理科の授業では手でかくほうがずっと楽よ。'),
 ('Kenji', "I hadn't considered that. I usually just skip them.", 'それは考えてなかった。いつも飛ばしてるよ。'),
 ('Lily', "You could take photos of mine, but you'd understand more if you drew them yourself.", '私のを撮ってもいいけど、自分でかいたほうが理解できるわ。'),
 ('Kenji', "Maybe. But I don't want to give up my laptop completely.", 'そうかも。でもパソコンを完全にやめたくはないな。'),
 ('Lily', "You don't have to. Use it for history, where there's a lot of text, and try paper for science.", 'やめなくていいの。文章の多い歴史はパソコン、理科は紙を試してみたら。'),
 ('Kenji', "All right. I'll do that for a month and then compare my test results.", 'わかった。1か月やって、テストの結果を比べてみる。')]
TALK6B = [
 ('Aiko', "I think our school shop should stop selling drinks in plastic bottles. The recycling bin is overflowing by lunchtime, and last Friday I counted nearly two hundred bottles.", '学校の売店はペットボトル飲料の販売をやめるべきだと思う。回収箱は昼にはあふれていて、先週金曜に数えたら200本近くあった。'),
 ('Ben', "I agree that's a lot, but if the shop stops selling them, students will just go to the convenience store. Then the bottles might end up on the street.", '多いのは確かだけど、売店でやめたら生徒はコンビニに行くだけで、空き容器が道に捨てられるかもしれないよ。'),
 ('Aiko', "Not if we give them another choice. We could put water fountains on every floor.", 'ほかの選択肢があれば大丈夫。各階に給水機を置けばいい。'),
 ('Ben', "Fountains are a great idea. But let's add them and keep selling drinks. People like having a choice, especially after sports.", '給水機はいい案だね。でも設置したうえで販売は続けよう。特に運動の後は選べるほうがいい。'),
 ('Carlos', "I wouldn't expect fountains alone to change much. North High School installed them last year, but their monthly bottle sales only fell from about a thousand to nine hundred.", '給水機だけではあまり変わらないと思う。北高校は去年設置したけど、月の販売本数は約1000本から900本に減っただけだ。'),
 ('Ben', "Really? That's a smaller drop than I imagined.", '本当？ 思ったより減っていないね。'),
 ('Carlos', "So how about charging an extra twenty yen for each bottle, and using the money for the fountains?", 'だから1本につき20円上乗せして、そのお金を給水機に使うのはどう？'),
 ('Aiko', "That would help, but people could still buy them. I'd rather remove them completely.", '効果はあるけど、それでも買える。私は完全になくしたい。'),
 ('Ben', "I could accept the extra charge, but I can't support a ban.", '上乗せは受け入れられるけど、禁止には賛成できない。'),
 ('Carlos', "I'm not ready for a ban either. Let's try the charge for one term first, and then look at the numbers again.", 'ぼくも禁止はまだ早いと思う。まず1学期だけ上乗せを試して、また数字を見よう。')]
P6 = {'label': '第6問', 'title': '対話・議論', 'pts': 14, 'tips': [], 'sections': [
 {'tag': 'A', 'times': 1, 'blocks': [], 'script': TALK6A, 'qs': [
   {'no': 34, 'prompt': "What is Lily's main point about taking notes by hand?", 'pts': 3, 'ans': 1,
    'choices': ['It makes her choose important information.', 'It is faster than typing.', 'It makes information easier to find.', 'It is necessary in every class.'],
    'ex': ['With a pen, I have to decide what really matters → ①。']},
   {'no': 35, 'prompt': 'What does Kenji decide to do?', 'pts': 3, 'ans': 3,
    'choices': ["Take photos of Lily's notes every day", 'Stop using his laptop', 'Use different methods for different subjects', 'Improve his handwriting before science class'],
    'ex': ['歴史はパソコン、理科は紙を1か月試す → ③。']}]},
 {'tag': 'B', 'times': 1, 'blocks': [], 'graphs': [
   ('Bottles in the bin at our school', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], [120, 140, 150, 170, 200]),
   ('Monthly bottle sales at North High', ['Before', 'After'], [1000, 400]),
   ('Monthly bottle sales at North High', ['Before', 'After'], [1000, 900]),
   ('Where students buy drinks', ['School', 'Store', 'Vending'], [60, 30, 10])], 'script': TALK6B, 'qs': [
   {'no': 36, 'prompt': '会話が終わった時点で、ペットボトル飲料の販売を完全にやめることに賛成しているのは三人のうち何人ですか。', 'pts': 4, 'ans': 2,
    'choices': ['0人', '1人', '2人', '3人'], 'ex': ['賛成は Aiko だけ。Ben は禁止に反対、Carlos はまず上乗せを試す。②。']},
   {'no': 37, 'prompt': 'Carlos の発言の根拠となる図表を選びなさい。', 'pts': 4, 'ans': 3, 'nchoices': 4,
    'ex': ['他校の給水機設置後、月の販売が約1000本→900本 → ③。']}]}]}

# 指示文は配布版と同じ（紙面の状況説明と、音声の日本語案内の両方に使う）
for _new, _old in zip(P5['sections'], _P5['sections']):
    _new['instr'] = _old['instr']
for _new, _old in zip(P6['sections'], _P6['sections']):
    _new['instr'] = _old['instr']; _new['tag'] = _old['tag']
PARTS = [P1, P2, P3, P4, P5, P6]
LISTENING = {'theme': '2027改訂版', 'parts': PARTS}
