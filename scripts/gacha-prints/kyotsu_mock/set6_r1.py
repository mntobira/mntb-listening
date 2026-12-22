"""2027年1月 共通テスト 英語リーディング 完全予想問題（全員プレゼント版）第1〜4問
2026年本試験の形式（テキストメッセージ／ウェブサイト／体験談／ニュースレターの推敲）に合わせた書き下ろし。"""

P1 = {
 'label': '第1問', 'title': 'テキストメッセージ（情報の読み取り・イラスト選択）', 'pts': 6,
 'gist': ['イギリスの高校に留学中の Mei と同級生の Liam が、冬の行事「Winter Lights」に出す紙ランタンについてやりとりする。',
          'ふくろうを作ることに決めるが、細かい羽は時間がかかるので「大きな形だけ」にし、目は切り抜いて光を通す。火は使わず LED だけ。'],
 'vocab': ['lantern ランタン・灯籠', 'feather 羽', 'cut out 切り抜く', 'LED light LED ライト', 'prize 賞'],
 'sections': [{
  'instr': 'You are studying at a high school in the UK. You are exchanging messages with Liam, a classmate, about the paper lantern your club will make for a winter event.',
  'blocks': [
   ('msg', 'Liam', "Hi Mei! Mrs Dawson just informed us that every club has to bring one paper lantern to the Winter Lights celebration next Friday. The Photography Club is making a dragon, so I think we should make something completely different. Any suggestions?", 'l'),
   ('msg', 'Mei', "How about an owl? We have plenty of white and yellow paper remaining from the poster competition. Owls look particularly beautiful in the winter, don't they?", 'r'),
   ('msg', 'Liam', "Good idea, but owls have so many small feathers. Cutting them all out would take too long. Maybe a simple star? The Science Club made one last year and it received a special prize.", 'l'),
   ('msg', 'Mei', "A star is too ordinary. What if we make an owl with only big shapes — a round body and two large eyes? Nothing small at all.", 'r'),
   ('msg', 'Liam', "OK, that works! We could cut out the eyes so the light shines through. Let's meet on Tuesday afternoon to cut the paper, and on Wednesday we'll put the light inside. Can you bring scissors? I'll bring glue and a small electric LED light.", 'l'),
   ('msg', 'Mei', "Sure! I'll bring two pairs. By the way, Mrs Dawson mentioned that the lantern must be shorter than 50 cm, so let's not make it unnecessarily large.", 'r'),
   ('msg', 'Liam', "Right. And absolutely no real candles — electric LED lights only. See you on Tuesday!", 'l'),
  ],
  'qs': [
   {'no': 1, 'prompt': "Why was Liam worried about making an owl lantern at first?", 'pts': 2, 'ans': 3,
    'choices': ['It would be too big.', 'The club did not have enough paper.', 'It would take too much time.', 'It would need a real candle.'],
    'ex': ["Liam: \"owls have so many small feathers. Cutting them all out would take too long.\" → ③。"]},
   {'no': 2, 'prompt': "When will Liam and Mei put the light inside the lantern?", 'pts': 2, 'ans': 2,
    'choices': ['On Tuesday', 'On Wednesday', 'On Thursday', 'On Friday'],
    'ex': ['火曜は紙を切る日、**水曜**に光を入れる → ②。金曜は行事の日。']},
   {'no': 3, 'prompt': "Which lantern will Mei and Liam make?", 'pts': 2, 'ans': 1, 'nchoices': 4,
    'pre': [('drawn', 'owl', [dict(body='round', eyes='large', feathers=False), dict(body='round', eyes='large', feathers=True),
                              dict(body='tall', eyes='large', feathers=False), dict(body='round', eyes='small', feathers=False)],
             {'per_row': 4, 'height_mm': 40})],
    'ex': ['「丸い体と大きな目だけ」「細かいものは何もなし」「目は切り抜く」→ ①。②は小さな羽がある、③は体が細長い、④は目が小さい。']},
  ]}]}

P2 = {
 'label': '第2問', 'title': 'ウェブサイトとコメント（グラフ・事実と意見）', 'pts': 12,
 'gist': ['青少年センター（Riverside Youth Centre）の「週末にやりたい活動」アンケート結果。上位2つ（料理・映画クラブ）を3月から始める。',
          '会員 Hiro・Emma・Sota のコメントを、事実と意見に分けて読み取る。クライミングは有料（£8）で施設の外で行う。コーディングは映画クラブと5票差で3位。'],
 'vocab': ['survey アンケート', 'outing 遠出・外出', 'cooker（英）調理用コンロ', 'afford 〜を払う余裕がある', 'workshop 講習会'],
 'sections': [{
  'instr': 'You are looking at the website of your local youth centre, which shows survey results and comments from its members.',
  'blocks': [
   ('box', [
    ('title', 'Riverside Youth Centre — Weekend Activity Survey'),
    ('p', "Last month, the centre asked its 120 members, aged 13 to 18, which new weekend activity they would most like us to offer. Nearly every member who visited during that period completed the questionnaire, so we believe that the results give a reasonably accurate picture of what our members want, although they cannot tell us what other young people in the neighbourhood might prefer. Taking the findings into account, we have decided to start the **two most popular activities** in March."),
    ('bar', {'title': 'Which activity would you like most? (number of members)', 'cats': ['Cooking', 'Film club', 'Coding workshop', 'Climbing', 'Gardening', 'Other'],
             'series': [[34, 27, 22, 21, 10, 6]], 'maxv': 40, 'step': 10}),
    ('small', "Please note: Climbing would be an outing to a sports hall in the next town and would cost £8 per person. All the other activities are free and would take place at the centre."),
    ('h', "Members' comments"),
    ('pl', "**Hiro (16):** I'm delighted that cooking came first. The centre's kitchen has six cookers, so up to twelve people can cook at the same time, which means that nobody will have to wait very long for a turn. Cooking is also the most useful skill of all, in my opinion, because it will help us live independently after we leave home."),
    ('pl', "**Emma (14):** I voted for the climbing wall. It finished fourth, but I still think it's the most exciting activity. Twenty-one members voted for it, and some of my friends can't afford £8, which is a shame. If the centre could find a way to reduce the cost, I am sure that many more members would take part."),
    ('pl', "**Sota (17):** Personally, I was disappointed that the coding workshop did not reach the top two, since it was only five votes behind the film club. Many of us are preparing for university entrance examinations, and I hope the centre will consider offering it in the autumn."),
   ]),
  ],
  'qs': [
   {'no': 1, 'prompt': "Which two activities will start in March?", 'pts': 3, 'ans': 2,
    'choices': ['Cooking and Coding workshop', 'Cooking and Film club', 'Film club and Coding workshop', 'Coding workshop and Climbing'],
    'ex': ['「最も人気のある2つ」＝グラフの上位2つ、料理（34）と映画クラブ（27）→ ②。']},
   {'no': 2, 'prompt': "Which of the following is an **opinion** (not a fact) in the comments?", 'pts': 3, 'ans': 4,
    'choices': ["The centre's kitchen has six cookers.", 'Twenty-one members voted for climbing.', 'Climbing costs £8 per person.', 'Cooking is the most useful skill.'],
    'ex': ['①②③は数や値段で確かめられる事実。④「最も役に立つ技能だ」は書き手の考え（in my opinion）→ ④。']},
   {'no': 3, 'prompt': "How many members chose either Film club or Coding workshop?", 'pts': 3, 'ans': 3,
    'choices': ['22', '27', '49', '61'],
    'ex': ['映画クラブ27＋コーディング22＝**49**。④61は料理＋映画クラブ（34＋27）のひっかけ。']},
   {'no': 4, 'prompt': "Which piece of information on the page best explains why climbing received fewer votes than cooking?", 'pts': 3, 'ans': 1,
    'choices': ['It costs money and takes place away from the centre.', 'It is only for members aged 13.', 'It will start in March.', 'It is held in a kitchen.'],
    'ex': ['クライミングだけが有料（£8）で、センターの外へ出かける。そのぶん票が伸びにくかったと考えられる → ①。']},
  ]}]}

P3 = {
 'label': '第3問', 'title': '体験談（出来事の順序・心情）', 'pts': 9,
 'gist': ['高校1年生 Kaito のブログ。夜通し20km歩く学校行事に、陸上部の自分は楽勝だと思って先頭を速く歩く。',
          'マメができ、懐中電灯も切れるが、同じグループの Yuna に助けられる。夜明けの海を全員で見て「速さより、一緒に進むこと」に気づく。'],
 'vocab': ['blister マメ', 'checkpoint 中継地点', 'plaster（英）絆創膏', 'flashlight 懐中電灯', 'pace 歩く速さ'],
 'sections': [{
  'instr': 'In English class, you are reading a blog post written by a Japanese high school student.',
  'blocks': [
   ('box', [
    ('title', 'Twenty Kilometres in the Dark'),
    ('small', 'by Kaito Ono'),
    ('p', "Every October, my school holds a night walk. All first-year students walk twenty kilometres from the school to the seaside in separate groups of five. We start at seven in the evening and arrive before sunrise. I belong to the running club, so I thought it would be easy. \"It's only walking,\" I told my group, and I took the lead at an impressive speed. My friends kept asking me to slow down, but I completely ignored them."),
    ('p', "After about three hours, my feet began to hurt. The new shoes I had bought for the occasion had given me painful blisters on both heels. I tried to hide it, but by the first checkpoint I was obviously limping. Yuna, a quiet and thoughtful girl in my group, noticed immediately. \"Let's take a rest,\" she said, and took a plaster out of her bag, as if she had been expecting this situation. I felt embarrassed. I was supposed to be the strongest member of the group."),
    ('p', "The night grew darker and considerably colder. Around midnight, my flashlight suddenly went out. The battery was dead; I had forgotten to check it beforehand. Without the light, I could hardly see the road, and I became anxious. Yuna, who was walking beside me, simply moved closer and held her own light so that it lit the ground for both of us. \"We'll share,\" she said. At the next rest stop, some volunteers were serving hot soup, and I never knew that plain miso soup could taste so wonderful."),
    ('p', "By the time the sky began to turn pink, we were walking extremely slowly, but nobody complained. On the last hill, the five of us stopped and quietly watched the sun rise over the beautiful sea. I suddenly realised that I had not thought about our speed for several hours. Another group, who had walked quickly and arrived two hours earlier, were already sleeping under blankets on the sand. Unfortunately, they missed the sunrise completely."),
    ('p', "I used to think that being strong meant being fast. That night, I learned that a group can only go as far as its slowest member, and that there is no shame in that. Next year, I'm going to carry additional plasters and an extra battery for everyone."),
   ]),
  ],
  'qs': [
   {'no': 1, 'prompt': "Why did Kaito think the night walk would be easy?", 'pts': 3, 'ans': 3,
    'choices': ['He had walked the same route before.', 'His group was the biggest.', 'He was a member of the running club.', 'He had bought new shoes.'],
    'ex': ['"I belong to the running club, so I thought it would be easy." → ③。新しい靴はマメの原因になった。']},
   {'no': 2, 'prompt': "Put the following events into the order in which they happened.\n{1} → {2} → {3} → {4}", 'pts': 3, 'ans': [4, 1, 2, 3], 'score': 'all',
    'choices': ["Kaito's flashlight stopped working.", "Kaito's group had some hot soup.", "Kaito's group watched the sun rise.", 'Kaito got blisters on his feet.',
                "Kaito's group reached the seaside before any other group."],
    'ans_text': '④→①→②→③',
    'ex': ['マメ（第2段落）→ 懐中電灯が切れる（第3段落・真夜中）→ 次の休憩所でスープ（第3段落）→ 日の出（第4段落）。',
           '⑤ 他のグループが2時間早く着いている。最初ではない。']},
   {'no': 3, 'prompt': "What did Kaito learn from the night walk?", 'pts': 3, 'ans': 4,
    'choices': ['Walking at night is more tiring than running.', 'A fast start decides the result.', 'Being strong means finishing before other groups.',
                'Moving at the pace of the group is more important than being fast.'],
    'ex': ['"a group can only go as far as its slowest member, and there is no shame in that" → ④。']},
  ]}]}

P4 = {
 'label': '第4問', 'title': 'ニュースレターの推敲（挿入・つなぎ語・差し替え・目的）', 'pts': 12,
 'gist': ['園芸部のニュースレター「Our Garden Is Growing」の下書き。1年間で畑は8箱になり、約30人が世話をしている。',
          '生物の授業での観察と、食堂の「金曜スープ」にハーブを使っていること。時間がかかるという心配に「短い作業で足りる」と答え、最後にポスターで新入部員を募る。'],
 'vocab': ['herb ハーブ', 'cafeteria 食堂', 'worry 心配する', 'in short sessions 短い時間に分けて', 'invite 誘う'],
 'sections': [{
  'instr': 'You are a member of the gardening club and are writing an article for the school newsletter. Below are your draft and your adviser\'s comments.',
  'blocks': [
   ('box', [
    ('title', 'Our Garden Is Growing'),
    ('p', "Last April, the Garden Club started a small vegetable garden behind the gym, in a corner of the school grounds that had been completely unused for many years. At first, we had only one wooden box and a few tomato plants, and several teachers doubted that anything would grow in such a shady place. Today we have eight boxes, and about thirty students voluntarily help to look after them. Many of them had never grown anything before becoming members of the club."),
    ('p', "Our garden has helped the school in two ways. First, it has become a valuable place to learn. In biology classes, first-year students measure how quickly bean plants develop each week. **(a)** Second, the garden provides food for the school. **(b)** Since then, we have grown basil, mint and parsley, and the cafeteria uses them in its Friday soup. **(c)** Several teachers and parents have also commented on the improvement, and students say the soup tastes noticeably better because they know exactly where the herbs came from. **(d)**"),
    ('p', "Some people worry that looking after a garden takes too much time, especially for students who are already busy with homework and other extracurricular activities. **[ B ]** most of the work can be done in short sessions. Ten minutes of watering at lunchtime is enough on most days, and members who are particularly busy can simply exchange their responsibilities with each other. __Tomatoes are one of the most popular vegetables in the world.__ In summer, a few enthusiastic members also come on Saturday mornings to harvest the vegetables."),
    ('p', "Next month, we will put up a colourful poster beside the cafeteria entrance to make more students aware of everything we do. **[ D ]** If you are interested, please come to Room 204 at lunchtime on Wednesdays, where experienced members will gladly explain the activities and answer any questions."),
   ]),
   ('box', [
    ('ja', '**顧問の先生のコメント**'),
    ('ja', 'A：第2段落に、次の文を入れる場所を考えましょう。'),
    ('ja', 'B：[ B ] に入る、前後をつなぐ語句を選びましょう。'),
    ('ja', 'C：下線部は話の流れに合っていません。差し替えましょう。'),
    ('ja', 'D：最後に、このポスターが何のためのものかをはっきり書きましょう。'),
   ]),
  ],
  'qs': [
   {'no': 1, 'prompt': "Based on Comment A, where is the best place to add the following sentence?\n\"In autumn, the cafeteria cook, Mr Brown, asked us to grow some herbs.\"", 'pts': 3, 'ans': 2,
    'choices': ['(a)', '(b)', '(c)', '(d)'],
    'ex': ['(b) の直後が "Since then, we have grown basil…"。「ブラウンさんに頼まれた」→「それ以来ハーブを育てている」と続くので、**(b)** → ②。']},
   {'no': 2, 'prompt': "Based on Comment B, which is the best expression to put in **[ B ]**?", 'pts': 3, 'ans': 4,
    'choices': ['For example,', 'As a result,', 'In other words,', 'However,'],
    'ex': ['直前は「時間がかかるという心配」、直後は「作業は短く分けられる」。逆の内容をつなぐ **However,** → ④。']},
   {'no': 3, 'prompt': "Based on Comment C, which is the best sentence to replace the underlined one?", 'pts': 3, 'ans': 1,
    'choices': ['Club members take turns, so nobody has to come every day.', 'Tomatoes grow best in warm weather.', 'Some members want to try growing rice next year.', 'The garden is behind the gym.'],
    'ex': ['段落は「時間がかかるのでは？」への答え。「当番制なので毎日来なくてよい」が前の文（10分で足りる）を支える → ①。']},
   {'no': 4, 'prompt': "Based on Comment D, which is the best sentence to put in **[ D ]**?", 'pts': 3, 'ans': 3,
    'choices': ['The poster will show how much food the garden produced last year.', 'The poster will ask the cafeteria to buy more vegetables.',
                'The poster will invite students of all years to join the club and learn how to grow food.', 'The poster will explain why plants need water.'],
    'ex': ['直後の「興味があれば Room 204 へ」とつながるのは、入部の呼びかけ → ③。']},
  ]}]}

PARTS_A = [P1, P2, P3, P4]
