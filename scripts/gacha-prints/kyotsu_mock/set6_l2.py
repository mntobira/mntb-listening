"""2027年1月 共通テスト 英語リスニング 完全予想問題（全員プレゼント版）第4〜6問
2027年の予想：4A は「グラフ完成（ダミー選択肢1つ）」型／テーブル別プログラム特定／4B は3条件で選ぶ／
5 は講義＋ワークシート＋内容一致＋学生の会話とグラフ／6A は二人の会話／6B は三人の会話。"""

P4 = {
 'label': '第4問', 'title': 'モノローグ（A：図表の完成／B：条件に合うものを選ぶ）', 'pts': 12,
 'tips': ['グラフの並べ替えは、最大・最小を先に決め、「〜より3少ない」「〜の約半分」で残りを埋める。選択肢が1つ余る（ダミー）ことに注意。',
          'B は条件が3つ。一つずつ「×」を付けて消していく。「〜ですが…」の後ろに大事な条件が来ることが多い。'],
 'sections': [
  {'tag': 'A（問18〜21）', 'times': 1, 'instr': '先生が、クラスで「通学方法」を調べた結果を説明しています。グラフの空欄 ( 18 )〜( 21 ) に入れるのに最も適切なものを選びなさい。選択肢が一つ余ります。',
   'blocks': [('bar', {'title': 'How students come to school (number of students)', 'cats': ['( 18 )', '( 19 )', '( 20 )', '( 21 )'], 'series': [[14, 11, 6, 2]], 'maxv': 16, 'step': 2}),
              ('pl', '①  By bus　　②  By bicycle　　③  By train　　④  On foot　　⑤  By car')],
   'script': [('M (teacher)', "Let me show you the results of our survey. Bicycles were the most popular way to come to school. Buses came second, with three fewer students. "
               "Train users were about half of the bus users. Only two students walk to school, which is the lowest number. And nobody comes by car, because our school does not allow it.",
               'アンケート結果を見せます。いちばん多かったのは自転車でした。バスが2位で、3人少なくなっています。電車の人はバスの約半分でした。徒歩の生徒はたった2人で、最も少ない数です。車で来る人はいません。学校が認めていないからです。')],
   'qs': [
    {'no': 1, 'prompt': '( 18 ) {1}　( 19 ) {2}　( 20 ) {3}　( 21 ) {4}', 'pts': 1, 'score': 'each', 'ans': [2, 1, 3, 4], 'nchoices': 5,
     'ans_text': '②・①・③・④',
     'ex': ['最多（14）＝自転車、バス＝3人少ない（11）、電車＝バスの約半分（6）、徒歩＝最少（2）。⑤ 車は誰もいない（ダミー）。']},
   ]},
  {'tag': 'A（問22〜25）', 'times': 1, 'instr': 'あなたは留学先で、キャリアフェアの案内放送を聞いています。各テーブルで行われるプログラムとして最も適切なものを選びなさい。選択肢が一つ余ります。',
   'blocks': [('table', [['Table', 'Program'], ['Table 1', '( 22 )'], ['Table 2', '( 23 )'], ['Table 3', '( 24 )'], ['Table 4', '( 25 )']], [50, 120]),
              ('pl', '①  Robot building　　②  Interview practice　　③  Writing a CV　　④  Talking with graduates　　⑤  Visiting a laboratory')],
   'script': [('W', "Welcome to the Career Fair. At the first table, staff members will help you write your CV, so please bring a pen. Next door, at Table 2, volunteers from local companies will practise job interviews with you. "
               "At Table 3, graduates of our school will talk about their jobs and answer your questions. Finally, at Table 4, you can try building a small robot. Unfortunately, the laboratory visit has been cancelled today.",
               'キャリアフェアへようこそ。最初のテーブルでは、スタッフが履歴書の書き方を手伝いますので、ペンを持ってきてください。隣の2番テーブルでは、地元企業のボランティアが就職面接の練習をしてくれます。3番テーブルでは、本校の卒業生が自分の仕事について話し、質問に答えます。最後の4番テーブルでは、小さなロボット作りに挑戦できます。残念ながら、研究所の見学は今日は中止になりました。')],
   'qs': [
    {'no': 2, 'prompt': '( 22 ) {1}　( 23 ) {2}　( 24 ) {3}　( 25 ) {4}', 'pts': 1, 'score': 'each', 'ans': [3, 2, 4, 1], 'nchoices': 5,
     'ans_text': '③・②・④・①',
     'ex': ['Table 1＝履歴書、Table 2＝面接練習、Table 3＝卒業生の話、Table 4＝ロボット作り。⑤ 研究所見学は中止（ダミー）。']},
   ]},
  {'tag': 'B（問26）', 'times': 1, 'instr': 'あなたは、放課後に勉強する場所を一つ選ぶために、4人の説明を聞いています。次の条件をすべて満たすものを選びなさい。',
   'blocks': [('box', [('pl', 'A. 静かである　B. 夜8時まで開いている　C. 各席にコンセントがある')]),
              ('table', [['Place', 'Condition A', 'Condition B', 'Condition C'], ['① Community Centre', '', '', ''], ['② City Library', '', '', ''],
                         ['③ Café Luna', '', '', ''], ['④ School Library', '', '', '']], [55, 40, 40, 40])],
   'script': [('1 (W)', "The Community Centre is open until nine, and there are plenty of outlets. But there is often a children's class in the main room, so it can get noisy.",
               'コミュニティセンターは9時まで開いていて、コンセントもたくさんあります。ただ、大きな部屋で子ども向けの教室がよくあるので、うるさくなることがあります。'),
              ('2 (M, British)', "The City Library has a silent study room. It closes at eight in the evening, and every seat has its own outlet.",
               '市立図書館には静かな自習室があります。閉まるのは夜8時で、どの席にも専用のコンセントがあります。'),
              ('3 (W, non-native)', "Café Luna is open until ten and has outlets by the windows. Of course, there is music all day.",
               'カフェ・ルナは10時まで開いていて、窓際にコンセントがあります。もちろん、一日中音楽が流れています。'),
              ('4 (M)', "Our school library is very quiet, and it has an outlet at every desk. It closes at five, though, because of the staff's working hours.",
               '学校の図書館はとても静かで、どの机にもコンセントがあります。ただし、職員の勤務時間の関係で5時に閉まります。')],
   'qs': [
    {'no': 3, 'prompt': 'Which place are you most likely to choose?', 'pts': 4, 'ans': 2,
     'choices': ['Community Centre', 'City Library', 'Café Luna', 'School Library'],
     'ex': ['① 騒がしい（A×）。③ 音楽（A×）。④ 5時に閉まる（B×）。② 静か・8時まで・各席コンセントで全て ○。']},
   ]},
 ]}

P5 = {
 'label': '第5問', 'title': '講義（ワークシート・内容一致・グラフ）', 'pts': 16,
 'tips': ['講義冒頭の「今日のテーマ」と「なぜ重要か」で、ワークシートの最初の空所が埋まることが多い。',
          '問4は、グラフの「傾向」と、学生が会話で言った「比較の基準（別の数字）」の両方がそろって初めて結論が出せる。'],
 'sections': [
  {'times': 1, 'instr': 'あなたは大学の授業で「素材としての海藻」についての講義を聞いています。ワークシートを完成させ、問いに答えなさい。',
   'blocks': [('box', [
      ('pl', '**Worksheet: Seaweed as a Material**'),
      ('pl', '○ Some kinds of seaweed can grow up to about ( 27 ) a day.'),
      ('table', [['Topic', 'Key point'],
                 ['Why it is useful', '( 28 )'],
                 ['Example of a product', '( 29 )'],
                 ['Problem', '( 30 )'],
                 ['Future plan', '( 31 )']], [55, 115]),
     ])],
   'script': [('W (lecturer)', "Today I'd like to talk about seaweed — not as food, but as a material. Some kinds of seaweed grow extremely fast. In good conditions, the largest kinds can grow about fifty centimetres in a single day.",
               '今日は海藻について、食べ物としてではなく素材として話したいと思います。海藻の中にはとても成長の速いものがあります。よい条件なら、大型の種類は1日に約50センチも伸びます。'),
              ('', "Why are researchers interested? Because seaweed needs no fresh water and no fertiliser. It grows in the sea, using only sunlight and the nutrients already in the water.",
               '研究者が関心を持つのはなぜでしょうか。海藻は真水も肥料も必要としないからです。海の中で、日光と水中の栄養だけで育ちます。'),
              ('', "One interesting product is packaging. A few companies now make small cups and bags from seaweed. They dissolve in water or can even be eaten, so they leave no rubbish behind.",
               '興味深い製品のひとつが包装材です。いくつかの会社が、海藻から小さなカップや袋を作っています。水に溶けたり、食べたりすることもできるので、ごみが残りません。'),
              ('', "There is a problem, though. Seaweed packaging is still more expensive than plastic, and it becomes soft when it gets wet, so it cannot yet hold some kinds of food.",
               'ただし問題もあります。海藻の包装材はまだプラスチックより高く、ぬれると柔らかくなるので、食品の種類によってはまだ入れられません。'),
              ('', "Looking ahead, several countries are planning large seaweed farms along their coasts. But these farms must be planned carefully, because they could change the habitats of fish and other sea life.",
               '将来に向けて、いくつかの国が海岸沿いに大規模な海藻養殖場を計画しています。しかし、魚などの海の生き物のすみかを変えてしまうおそれがあるため、慎重な計画が必要です。')],
   'qs': [
    {'no': 1, 'prompt': 'Choose the best option for ( 27 ).', 'pts': 4, 'ans': 2,
     'choices': ['5 cm', '50 cm', '5 m', '50 m'],
     'ex': ['\"about fifty centimetres in a single day\" → ②。']},
    {'no': 2, 'prompt': 'Choose the best options for ( 28 )–( 31 ).\n( 28 ) {1}　( 29 ) {2}　( 30 ) {3}　( 31 ) {4}', 'pts': 2, 'score': 'pairs', 'ans': [1, 3, 4, 5],
     'choices': ['It needs no fresh water or fertiliser', 'It can be grown only in Asia', 'Cups and bags that dissolve or can be eaten', 'It costs more than plastic and gets soft when wet',
                 'Farms must be planned carefully to protect sea life', 'It can grow only in cold water'],
     'ans_text': '①・③ ／ ④・⑤（各組完答）',
     'ex': ['( 28 ) 真水も肥料も不要 → ①。( 29 ) 溶ける・食べられるカップや袋 → ③。( 30 ) 高く、ぬれると柔らかくなる → ④。( 31 ) 養殖場は慎重な計画が必要 → ⑤。']},
    {'no': 3, 'prompt': 'Which statement agrees with the lecture?', 'pts': 4, 'ans': 3,
     'choices': ['Seaweed packaging is already cheaper than plastic.', 'Seaweed farms have no effect on sea life.', 'Seaweed can be used to make packaging that leaves no rubbish.', 'Seaweed grows well only with fertiliser.'],
     'ex': ['\"leave no rubbish behind\" → ③。① 高い。② 影響の可能性。④ 肥料は不要。']},
   ]},
  {'tag': '問4', 'times': 1, 'instr': '講義の後、二人の学生がグラフを見ながら話しています。',
   'blocks': [('line', {'title': 'Price of one seaweed cup (pence)', 'cats': ['2020', '2021', '2022', '2023', '2024'],
                        'series': [[9, 8, 6, 5, 4]], 'legend': ['Seaweed cup'], 'maxv': 10})],
   'script': [('M (student)', "The price of a seaweed cup has gone down every year since 2020.", '海藻のカップの値段は、2020年から毎年下がっているね。'),
              ('W (student)', "Yes, but a plastic cup still costs three pence. So we are not there yet.", 'ええ、でもプラスチックのカップはまだ3ペンスよ。だからまだそこまでは来ていないわ。'),
              ('M (student)', "True, but the gap is getting smaller.", 'たしかに。でも差は縮まってきているよ。')],
   'qs': [
    {'no': 4, 'prompt': 'Which conclusion is best supported by the graph and the conversation?', 'pts': 4, 'ans': 4,
     'choices': ['Seaweed cups have been cheaper than plastic cups since 2023.', 'The price of seaweed cups rose after 2022.', 'Plastic cups are now more expensive than seaweed cups.',
                 'Seaweed cups were still more expensive than plastic cups in 2024, but the difference has become smaller.'],
     'ex': ['2024年は4ペンス＞プラスチック3ペンス。9→4と毎年下がり、差は縮小 → ④。']},
   ]},
 ]}

P6 = {
 'label': '第6問', 'title': '対話・議論（A：二人の意見／B：三人の議論）', 'pts': 14,
 'tips': ['A の「二人が合意した点」は、相手の発言に \"That\'s true\" \"I agree\" と返した部分を探す。',
          'B は「誰が何に賛成か」を、発言のたびに表にして整理。途中で意見を修正する人に注意。'],
 'sections': [
  {'tag': 'A', 'times': 1, 'instr': '二人の高校生、Lily と Kenji が、授業のノートの取り方について話しています。',
   'script': [('Kenji', "I'm thinking of taking notes on a laptop in class. I can type much faster than I write.", '授業のノートをパソコンで取ろうかと思ってるんだ。手で書くよりずっと速く打てるから。'),
              ('Lily', "Typing is faster, but that can be a problem. You tend to write down everything the teacher says without really thinking about it.", '打つのは速いけど、それが問題にもなるの。先生の言うことを、よく考えずに全部書き取ってしまいがちなのよ。'),
              ('Kenji', "Hmm, that's true. Sometimes I don't remember anything afterwards.", 'うーん、たしかに。あとで何も覚えていないことがあるな。'),
              ('Lily', "When I write by hand, I have to choose what's important, so I understand better. But for long reports, I use a laptop.", '手で書くときは大事なことを選ばなきゃいけないから、よく理解できるの。でも長いレポートにはパソコンを使うわ。'),
              ('Kenji', "OK. I'll try both and see which one works better for each subject.", 'わかった。両方試して、科目ごとにどちらが合うか確かめてみるよ。')],
   'qs': [
    {'no': 1, 'prompt': "What is Lily's main point?", 'pts': 3, 'ans': 2,
     'choices': ['Laptops should not be used in class.', 'Writing by hand helps us think about what is important.', 'Typing is slower than writing.', 'Reports should always be written by hand.'],
     'ex': ['手書きは「大事なことを選ぶ」ので理解が深まる → ②。長いレポートにはパソコンを使うと言っている（①×④×）。']},
    {'no': 2, 'prompt': 'What does Kenji decide to do?', 'pts': 3, 'ans': 4,
     'choices': ['Buy a new laptop', 'Stop taking notes', 'Use a laptop for every subject', 'Try both methods and compare them'],
     'ex': ['\"I\'ll try both and see which one works better\" → ④。']},
   ]},
  {'tag': 'B', 'times': 1, 'instr': '三人の高校生（Aiko、Ben、Carlos）が、学校の売店でペットボトル飲料の販売をやめるべきかについて話しています。',
   'script': [('Aiko', "I think we should stop selling plastic bottles at the school shop. The bin is full of them every day. I counted nearly two hundred last Friday.", '学校の売店でペットボトルの販売をやめるべきだと思う。ごみ箱は毎日それでいっぱい。先週の金曜に数えたら200本近くあったの。'),
              ('Ben', "I understand, but if the shop stops selling them, students will buy drinks outside and leave the bottles on the street. Maybe we should put in a water fountain first.", 'わかるけど、売店でやめたら、生徒は外で飲み物を買って、道に空き容器を捨てるんじゃないかな。まず給水機を置くほうがいいと思う。'),
              ('Carlos', "A fountain is a good first step. But a nearby school installed fountains last year, and their bottle sales fell by only about ten percent. I think we also need a small extra charge on each bottle.", '給水機は最初の一歩としてはいいね。でも近くの学校は去年給水機を入れたけど、ボトルの売り上げは約10％しか減らなかったんだ。1本ごとに少額の追加料金も必要だと思う。'),
              ('Aiko', "An extra charge could work. But in the end, I'd still like us to stop selling them completely.", '追加料金はうまくいくかもしれない。でも最終的には、やっぱり完全に販売をやめたいな。')],
   'qs': [
    {'no': 3, 'prompt': 'How many of the three students think that installing a water fountain is a good first step?', 'pts': 4, 'ans': 3,
     'choices': ['0', '1', '2', '3'],
     'ex': ['Ben が提案、Carlos が \"a good first step\" と賛成 → **2人**。Aiko は給水機には触れていない。選択肢の ③ は「2」。']},
    {'no': 4, 'prompt': "Which fact best supports Carlos's opinion?", 'pts': 4, 'ans': 2,
     'choices': ['The number of plastic bottles in the school bin each day', 'The change in bottle sales after fountains were installed at another school',
                 'The number of students who buy drinks outside school', 'The price of bottled water in shops'],
     'ex': ['Carlos の根拠は「他校で給水機を入れても売り上げは約10％しか減らなかった」→ ②。① は Aiko、③ は Ben の論点。']},
   ]},
 ]}

PARTS_B = [P4, P5, P6]
