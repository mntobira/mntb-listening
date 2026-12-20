"""2027年1月 共通テスト 英語リーディング 完全予想問題（全員プレゼント版）第5〜6問
2026年本試験の形式（複数資料の照合／物語文の時系列）に合わせた書き下ろし。"""

P5 = {
 'label': '第5問', 'title': 'ボランティア募集チラシ・申込用紙・メール（複数資料の照合）', 'pts': 16,
 'gist': ['港町の「Heritage Weekend（文化遺産の週末）」のボランティア募集チラシ、高校生 Kota の申込用紙、主催者からの返信メール。',
          '年齢条件と保護者の署名、役割ごとの研修の有無、勤務時間に応じたお礼（6時間で昼食券、8時間で修了証）、シフトと研修形式の変更を照合する。'],
 'vocab': ['volunteer ボランティア', 'guardian 保護者', 'shift 勤務時間帯', 'voucher 引換券', 'certificate 修了証', 'fill 〜が埋まる'],
 'sections': [{
  'instr': 'あなたは留学先の高校に通う Kota の友人として、彼のボランティア応募を手伝っています。次の資料を読みなさい。',
  'blocks': [
   ('box', [
    ('title', 'Harbour Town Heritage Weekend — Volunteers Wanted!'),
    ('p', 'Every June, Harbour Town opens its old buildings to visitors. We expect more than **3,000 visitors** this year, and we need friendly volunteers to help them enjoy our town\'s history. Volunteers must be **16 or older**. If you are under 18, a parent or guardian must sign your form.'),
    ('table', [['Role', 'What you will do', 'Training'],
               ['Guide', 'Lead 30-minute tours of the Old Customs House', 'Required (1 hour)'],
               ['Greeter', 'Welcome visitors and hand out maps at the Town Hall', 'None'],
               ['Photographer', 'Take photos for our website (bring your own camera)', 'None']], [30, 100, 44]),
    ('pl', '**Shifts (second weekend of June):** Saturday morning 9:00–12:00 / Saturday afternoon 1:00–4:00 / Sunday 10:00–1:00\n'
           '**Thank-you gifts:** Volunteers who work **6 hours or more** in total receive a lunch voucher for local cafés. Those who work **8 hours or more** also receive a certificate.\n'
           '**Apply by 20 May** using the online form.'),
   ]),
   ('box', [
    ('h', 'Application Form (summary)'),
    ('table', [['Name', 'Kota Mizuno', 'Age', '17'],
               ['First choice', 'Guide', 'Second choice', 'Greeter'],
               ['Shifts', 'Saturday morning, Saturday afternoon', 'Languages', 'English, Japanese'],
               ['Parent\'s signature', 'Attached', 'Camera', 'No']], [34, 62, 34, 44]),
   ]),
   ('box', [
    ('small', '**From:** Heritage Weekend Office\n**To:** Kota Mizuno\n**Subject:** Your application'),
    ('p', 'Dear Kota,'),
    ('p', 'Thank you for applying. We would be happy to have you as a Guide. Unfortunately, all Guide places on Saturday afternoon are already filled. However, we still need guides on Sunday morning, so we have moved your second shift to **Sunday 10:00–1:00**. If this is a problem, please let us know by 25 May.'),
    ('p', 'Guides need one hour of training. It was going to be held at the Town Hall on the evening of 2 June, but it will now be held **online at 6:00 p.m. on the same day**, and we will send you a link. '
          'Also, since you speak Japanese, we would like to ask you to lead one tour in Japanese for a visiting school group on Sunday. Please tell us if you are willing.'),
    ('p', 'Best wishes,\nHeritage Weekend Office'),
   ]),
  ],
  'qs': [
   {'no': 1, 'prompt': 'What did Kota have to include with his application because of his age?', 'pts': 3, 'ans': 2,
    'choices': ['A recommendation from a teacher', 'A signature from a parent or guardian', 'A photo of himself', 'A sample of his own tour'],
    'ex': ['17歳（18歳未満）→ 保護者の署名が必要。申込用紙の \"Parent\'s signature: Attached\" と一致 → ②。']},
   {'no': 2, 'prompt': 'Kota will work {1} in total, and he will receive {2}.', 'pts': 3, 'ans': [2, 4], 'score': 'all', 'no_balance': True,
    'choices': ['3 hours', '6 hours', '9 hours', 'a lunch voucher only', 'a certificate only', 'a lunch voucher and a certificate'],
    'ans_text': '②・④（完答）',
    'ex': ['{1}：土曜午前（3時間）＋日曜（3時間）＝**6時間** → ②。', '{2}：6時間以上で昼食券、8時間以上で修了証も → Kota は昼食券のみ → ④。']},
   {'no': 3, 'prompt': 'When and how will Kota take the Guide training?', 'pts': 3, 'ans': 3,
    'choices': ['At the Town Hall on the evening of 2 June', 'Online on 25 May', 'Online at 6:00 p.m. on 2 June', 'At the Old Customs House on Sunday'],
    'ex': ['メールで、Town Hall での研修がオンライン（同日の午後6時）に変更された → ③。']},
   {'no': 4, 'prompt': 'Which of the following are true? Choose the best combination.\nA. Photographers must complete one hour of training.\nB. A 15-year-old can join if a parent signs the form.\nC. Volunteers who work six hours in total will get a lunch voucher.\nD. The organisers expect more than 3,000 visitors.', 'pts': 3, 'ans': 4,
    'choices': ['A and B', 'A and D', 'B and C', 'C and D'],
    'ex': ['C：6時間以上で昼食券 → 正。D：3,000人以上の来場を見込む → 正。', 'A：研修が必要なのは Guide のみ。B：16歳以上が条件 → 誤。']},
   {'no': 5, 'prompt': 'Which **two** can be inferred from the materials? (The order does not matter.)', 'pts': 4, 'ans': [2, 4], 'any_order': True,
    'choices': ['Kota will receive a certificate.', 'Kota may lead a tour in a language other than English.', 'Kota has been given the role of Greeter.',
                'Kota can take the training without going to the Town Hall.', 'Kota has to apply again before 25 May.'],
    'ans_text': '②・④（順不同）',
    'ex': ['② 日本語でのツアーを頼まれている。④ 研修はオンラインに変更。',
           '① 修了証は8時間以上。③ 第一希望の Guide で採用。⑤ 25日までは「問題があれば連絡」であって再応募ではない。']},
  ]}]}

P6 = {
 'label': '第6問', 'title': '物語文＋発表メモ（時系列・気持ちの変化）', 'pts': 12,
 'gist': ['架空の少女 Nana が、両親の仕事の都合で漁師町の祖父のもとで暮らし、網を繕う仕事を通して町と自分への見方を変えていく物語。',
          '最初は祖父の手つきをただ眺めていたが、自分で結び目を作って結び直され、怒って帰る。その夜、祖父は彼女の結び目だけをほどかずに残していた。台風のあと、2人で夜通し網を直す。',
          '※設問の題材としての架空の人物です。'],
 'vocab': ['mend 繕う', 'knot 結び目', 'harbour（英）港', 'typhoon 台風', 'hum 鼻歌を歌う', 'tie 結ぶ'],
 'sections': [{
  'instr': 'あなたは英語の授業で、技術を身につけることについての物語を読み、発表メモを作っています。',
  'blocks': [
   ('box', [
    ('title', 'The Net Mender\'s Hands'),
    ('p', 'When Nana was twelve, her parents\' work took them abroad, and she was sent to live with her grandfather in a small fishing town. She had never liked the smell of the sea, and she did not like the silence of his house either. '
          'Every morning he sat at the harbour with a huge orange net across his knees, mending holes with a wooden needle. He never asked her to help.'),
    ('p', 'Nana sat nearby with her phone, pretending not to watch. After a few weeks, however, she began to notice how his fingers moved: over, under, pull, tie. It looked like a kind of dance.'),
    ('p', 'One day, when her grandfather went to buy tea, she picked up the needle. The knot slipped. She tried again and again until her fingers were red. When he came back, he said nothing. He picked up the net, looked at her knots, untied every one of them and quietly started again. '
          'Nana was so angry that she ran home and told herself she would never touch a net again.'),
    ('p', 'That night she heard him humming softly in the kitchen. On the table lay a small piece of net with a single knot left in it. It was hers — the only one he had not untied. \"That one is strong,\" he said. \"You pulled it the right way.\" She had to look away so that he would not see her smile.'),
    ('p', 'Over the following months, Nana learned to tie the knots properly. Then, in autumn, a typhoon tore through the harbour and damaged nearly every net. The fishermen had to go back out in only three days, and her grandfather could not finish the work alone. '
          'Nana worked beside him until midnight every night, and by the third morning the last net was ready. An old fisherman put a hand on her shoulder and said, \"These are good knots.\"'),
    ('p', 'Now sixteen, Nana still lives in the town, even though her parents have come home. Her friends in the city often ask why she spends her weekends with fishing nets. She tells them that she once thought mending was something you did to old, broken things. \"But it isn\'t,\" she says. \"It\'s how you keep something going.\"'),
   ]),
   ('box', [
    ('ja', '**発表メモ**'),
    ('pl', '**Nana and the Nets**'),
    ('pl', '・Events in order → 問1 (four boxes)'),
    ('pl', '・The single knot → 問2'),
    ('pl', '・After the typhoon → 問3'),
    ('pl', '・What her story shows → 問4 (two answers)'),
   ]),
  ],
  'qs': [
   {'no': 1, 'prompt': 'Put the following events into the order in which they happened.\n{1} → {2} → {3} → {4}', 'pts': 3, 'ans': [3, 1, 4, 2], 'score': 'all',
    'choices': ['Nana\'s grandfather untied her knots.', 'Nana worked on the nets after a typhoon.', 'Nana began to notice her grandfather\'s hands.', 'Nana ran home in anger.'],
    'ans_text': '③→①→④→②',
    'ex': ['祖父の指の動きに気づく（第2段落）→ 結び目をすべてほどかれる（第3段落）→ 怒って走って帰る（第3段落）→ 台風のあと網を直す（第5段落）。']},
   {'no': 2, 'prompt': 'What did the single knot on the kitchen table show?', 'pts': 3, 'ans': 4,
    'choices': ['Nana\'s grandfather wanted her to stop working on nets.', 'Nana\'s grandfather was still angry with her.', 'Nana\'s grandfather had forgotten to untie it.', 'Nana\'s grandfather recognised that she had tied one knot well.'],
    'ex': ['\"That one is strong. You pulled it the right way.\" → 1つだけ正しく結べていたと認めた → ④。']},
   {'no': 3, 'prompt': 'What was the situation after the typhoon?', 'pts': 3, 'ans': 1,
    'choices': ['Many nets were damaged and had to be ready in three days.', 'The fishermen had decided to stop fishing for the season.', 'Nana\'s grandfather had refused any help.', 'The harbour was closed for a month.'],
    'ex': ['ほぼすべての網が傷み、3日で出漁しなければならなかった → ①。']},
   {'no': 4, 'prompt': 'Choose **two** statements that the story supports. (The order does not matter.)', 'pts': 3, 'ans': [1, 3], 'any_order': True,
    'choices': ['Patient work on a skill can earn the respect of others.', 'Mending is only for things that are old and broken.', 'Taking time to learn something difficult can change how we see our lives.',
                'Young people dislike living in small towns.', 'Fishermen have no use for new helpers.'],
    'ans_text': '①・③（順不同）',
    'ex': ['① 漁師に \"good knots\" と認められた。③ 最後の言葉：繕うことは「続けていくこと」→ 見方が変わった。',
           '② Nana 自身が否定。④⑤ 本文に根拠なし。']},
  ]}]}

PARTS_B1 = [P5, P6]
