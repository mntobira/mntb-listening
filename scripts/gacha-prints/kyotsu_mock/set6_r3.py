"""2027年1月 共通テスト 英語リーディング 完全予想問題（全員プレゼント版）第7〜8問
第7問は「本文と生徒の具体的な生活を照合する」新形式（2026年本試験の問5）を想定。
第8問は意見・資料・エッセイの構成（Step 1〜3）形式。"""

P7 = {
 'label': '第7問', 'title': '論理的な文章＋発表スライド（要点・生活への応用）', 'pts': 16,
 'gist': ['「10代の睡眠」についての説明文。思春期には体内時計が後ろへずれて眠くなる時間が遅くなるが、必要な睡眠は8〜10時間。',
          '睡眠不足は集中力・気分・けがのリスクに影響する。就寝前の強い光（画面）、夕方以降のカフェイン、休日の寝だめは睡眠を乱しやすい。短い昼寝（20〜30分）や毎日ほぼ同じ時刻に起きることは助けになる。',
          '最後に、4人の生徒の具体的な生活習慣を本文の助言と照らし合わせる新形式の設問。'],
 'vocab': ['body clock 体内時計', 'melatonin メラトニン（眠気を促すホルモン）', 'caffeine カフェイン', 'consistent 一貫した', 'nap 昼寝', 'concentrate 集中する'],
 'sections': [{
  'instr': 'あなたは「睡眠と健康」についての発表のために、次の記事を読んでスライドを作っています。',
  'blocks': [
   ('box', [
    ('title', 'Why Teenagers Feel Sleepy in the Morning'),
    ('p', 'Many teenagers are told that they are lazy because they cannot get up in the morning. Scientists, however, have a different explanation. During the teenage years, the body clock moves later: the brain starts to release melatonin, the hormone that makes us sleepy, about one or two hours later than it did in childhood. '
          'As a result, a fifteen-year-old who feels wide awake at 11 p.m. is not necessarily being careless. His or her body simply is not ready for sleep yet.'),
    ('p', 'The problem is that school usually starts early, but the amount of sleep teenagers need does not change. Most experts say that people aged 14 to 17 need between eight and ten hours a night. Surveys in several countries suggest that a large number of students get less than that on school days. '
          'Lack of sleep affects far more than our mood. Tired students find it harder to concentrate, remember new information and control their emotions, and athletes who sleep less are more likely to be injured.'),
    ('p', 'Several habits make the situation worse. The first is bright light before bed. Light from phones, tablets and computers tells the brain that it is still daytime, so melatonin is released even later. The second is caffeine. Coffee, tea and energy drinks can stay in the body for six hours or more, so a drink at dinner time can still be working at midnight. '
          'The third is \"catching up\" on weekends. Sleeping until noon on Sunday may feel good, but it moves the body clock even later, and on Monday morning the student feels as if he or she has flown across several time zones.'),
    ('p', 'What can teenagers do? Experts recommend going to bed and getting up at roughly the same time every day, including weekends, with a difference of no more than an hour or so. Turning off screens thirty to sixty minutes before bed, and keeping the bedroom dark and cool, also helps. '
          'A short nap of 20 to 30 minutes in the afternoon can improve alertness, but a long nap late in the day can make it harder to fall asleep at night.'),
    ('p', 'Some schools have responded by changing their schedules. After a school in Scotland moved its first lesson from 8:30 to 9:30, teachers reported that fewer students were late and that more of them said they felt awake in the first class. '
          'Not every school can make this change, however, because of bus timetables and club activities. In the meantime, the most realistic solution is for each student to make small changes — and to be told that feeling sleepy in the morning is a matter of biology, not of character.'),
   ]),
   ('slide', 'Teenagers and Sleep', ['The teenage body clock: moves ( 問1 )', 'How much sleep we need: 8–10 hours (ages 14–17)',
                                     'Habits that cause trouble: ( 問2 )', 'What helps: ( 問3 )']),
   ('box', [
    ('h', 'Four students\' habits (for 問5)'),
    ('table', [['Student', 'Habits on school days and weekends'],
               ['Aya', 'Turns off her phone at 10:00 p.m. Goes to bed at 10:30 and wakes up at 6:30, also on Saturdays and Sundays. Drinks no coffee.'],
               ['Ben', 'Watches videos in bed until 1:00 a.m. Wakes up at 7:00 on school days and sleeps until 1:00 p.m. on Sundays.'],
               ['Chika', 'Has a large cup of tea at 8:00 p.m. while studying. Goes to bed at 11:30. Takes a 20-minute nap after school.'],
               ['Daiki', 'Naps for two hours at 5:00 p.m. every day. Goes to bed at midnight and wakes up at 7:00.']], [26, 148]),
   ]),
  ],
  'qs': [
   {'no': 1, 'prompt': 'Which best completes \"The teenage body clock\" on the slide?', 'pts': 3, 'ans': 4,
    'choices': ['earlier, so teenagers get sleepy in the afternoon', 'earlier, so teenagers wake up before sunrise', 'later, so teenagers need more caffeine', 'later, so teenagers feel sleepy later at night'],
    'ex': ['第1段落：体内時計が後ろにずれ、メラトニンが1〜2時間遅く出る → 夜、眠くなるのが遅くなる → ④。']},
   {'no': 2, 'prompt': 'Which best completes \"Habits that cause trouble\" on the slide? (Choose the best combination.)', 'pts': 3, 'ans': 2,
    'choices': ['Napping for twenty minutes / drinking water / going to bed early', 'Using screens before bed / drinking caffeine in the evening / sleeping until noon on weekends',
                'Keeping the room dark / getting up at the same time / eating breakfast', 'Studying until late / walking to school / listening to music'],
    'ex': ['第3段落：寝る前の強い光、夕方以降のカフェイン、週末の寝だめ → ②。']},
   {'no': 3, 'prompt': 'Choose **two** items that best complete \"What helps\" on the slide. (The order does not matter.)', 'pts': 4, 'ans': [1, 5], 'any_order': True,
    'choices': ['Getting up at about the same time every day', 'Sleeping for two hours in the late afternoon', 'Drinking a cup of coffee before bed',
                'Staying in bed until noon on Sundays', 'Turning off screens thirty to sixty minutes before bed'],
    'ans_text': '①・⑤（順不同）',
    'ex': ['① 毎日ほぼ同じ時刻に起きる。⑤ 就寝30〜60分前に画面を消す（第4段落）。',
           '② 夕方の長い昼寝は逆効果。③ カフェイン。④ 寝だめ。']},
   {'no': 4, 'prompt': 'What is the author\'s main point in the last paragraph?', 'pts': 3, 'ans': 3,
    'choices': ['All schools should start later because of bus timetables.', 'Students who feel sleepy should do more club activities.', 'Sleepiness in the morning has a biological cause, and small changes can help.', 'Scottish students sleep better than other students.'],
    'ex': ['最終段落：眠いのは性格ではなく生物学的なこと、現実的な解決は一人ひとりの小さな工夫 → ③。']},
   {'no': 5, 'prompt': 'Based on the article, which student\'s habits are the best for getting enough good sleep?', 'pts': 3, 'ans': 1,
    'choices': ['Aya', 'Ben', 'Chika', 'Daiki'],
    'ex': ['Aya：画面を消す・毎日同じ時刻に起きる（週末も）・カフェインなし → すべて本文の助言どおり → ①。',
           'Ben：寝る前の動画と寝だめ。Chika：夜8時の紅茶（カフェイン）。Daiki：夕方の2時間の昼寝。']},
  ]}]}

P8 = {
 'label': '第8問', 'title': '複数の資料＋論説文の構成（統合・要約）', 'pts': 17,
 'gist': ['テーマ「観光客が多すぎる町は、入場料（観光税）を取るべきか」。記事（オーバーツーリズムと入場料の導入例）、グラフ（住民が困っていること）、5人の意見、補足資料。',
          'エッセイの構成メモ（Step 1〜3）を完成させる。Reason 3 は構成メモ内に出てくるので、資料の「お金の使い道」に着目する。'],
 'vocab': ['overtourism 観光公害', 'entry fee 入場料', 'resident 住民', 'income 収入', 'crowded 混雑した', 'preserve 守る'],
 'sections': [{
  'instr': 'あなたは「人気の観光地は入場料を取るべきか」についてエッセイを書くために、次の資料を集めました。',
  'blocks': [
   ('box', [
    ('h', 'Source A — Article'),
    ('p', 'Some of the world\'s most famous towns now receive many times more visitors than they have residents. In one old harbour town in southern Europe, about 3,000 people live in the centre, yet more than two million tourists come every year. '
          'Residents say that the narrow streets are so crowded in summer that it takes thirty minutes to walk to a shop that is five minutes away. Local housing is also more expensive because many flats are rented to tourists.'),
    ('p', 'Last year the town introduced a daily entry fee of five euros for visitors who do not stay overnight. Hotel guests and residents do not pay. After one year, the number of day visitors fell by about 12%, and the town collected 1.8 million euros. '
          'However, some shop owners say their sales dropped, and some tourists complained that the system was complicated. Experts say that the effect of a fee depends on how much it costs and how the money is used.'),
   ]),
   ('bar', {'title': 'What causes the most trouble for residents? (Residents, n = 400, up to two answers)', 'cats': ['Crowded streets', 'High rent', 'Noise', 'Litter', 'Few shops for locals'],
            'series': [[62, 48, 35, 27, 19]], 'unit': '%', 'maxv': 70, 'step': 10}),
   ('box', [
    ('h', 'Source B — Opinions'),
    ('pl', '**Marta (resident):** I love my town, but in summer I can hardly leave my house. A small fee would at least make people think before they come.'),
    ('pl', '**Mr. Costa (shop owner):** Tourists are important for my business. If we charge them, some will go to other towns, and I will lose customers. I would rather spread visitors across the year.'),
    ('pl', '**Emi (tourist from Japan):** Five euros is not much, but I was unhappy when I could not find out where to pay. If the fee is used to keep the town clean and safe, I think most visitors would accept it.'),
    ('pl', '**Tom (university student):** Budget travellers like me may stop coming. I think a better idea is to make the fee lower for young people, or to charge more on the busiest days.'),
    ('pl', '**Ms. Rossi (city official):** The fee is not meant to keep people away but to protect the town. The income pays for cleaning, repairs to old buildings and more buses, which makes life better for residents and tourists alike.'),
   ]),
   ('box', [
    ('h', 'Source C — How the money was used (last year)'),
    ('table', [['Use', 'Amount (million euros)'], ['Street cleaning and rubbish collection', '0.7'], ['Repairs to old buildings', '0.6'], ['Extra buses for residents', '0.3'], ['Management of the fee system', '0.2']], [110, 64]),
    ('small', 'Total: 1.8 million euros'),
   ]),
   ('box', [
    ('ja', '**エッセイの構成メモ**'),
    ('pl', '**Title:** A Fee to Protect Our Towns'),
    ('pl', '**Step 1:** Position → {問1}'),
    ('pl', '**Step 2:** Reason 1: Crowds cause real problems for residents → {問2}'),
    ('pl', '　　　　　Reason 2: A fee can reduce the number of visitors without closing the town → {問3}'),
    ('pl', '　　　　　Reason 3: {問4}'),
    ('pl', '**Step 3:** Conclusion → {問5}'),
   ]),
  ],
  'qs': [
   {'no': 1, 'prompt': 'Which position best matches the title?', 'pts': 3, 'ans': 2,
    'choices': ['Tourists should be banned from all old towns.', 'Popular towns should charge an entry fee and use it to protect the town.', 'Shops should close in the summer.', 'Fees should be charged only to residents.'],
    'ex': ['題名 \"A Fee to Protect Our Towns\" → ②。']},
   {'no': 2, 'prompt': 'Choose **two** pieces of evidence that support Reason 1. (The order does not matter.)', 'pts': 4, 'ans': [3, 4], 'any_order': True,
    'choices': ['Hotel guests do not have to pay the fee.', 'Most tourists said the system was complicated.', 'A short walk can take thirty minutes in summer.',
               '62% of residents said crowded streets are their biggest problem.', 'Shop owners lost money.'],
    'ans_text': '③・④（順不同）',
    'ex': ['③ 夏は5分の道のりに30分。④ グラフで混雑が62％で最多。', '① ② ⑤ は Reason 1（住民の困りごと）の根拠ではない。']},
   {'no': 3, 'prompt': 'Which is the best evidence for Reason 2?', 'pts': 3, 'ans': 1,
    'choices': ['After one year, the number of day visitors fell by about 12%.', 'Five euros is a small amount for tourists.', 'Mr. Costa wants to spread visitors across the year.', 'Hotels in the town are expensive.'],
    'ex': ['入場料の導入後、日帰り客が約12％減った → ①。']},
   {'no': 4, 'prompt': 'Which is the best Reason 3, supported by Source B and Source C?', 'pts': 3, 'ans': 4,
    'choices': ['Visitors will be able to enter the town for free.', 'Tom will be able to travel at lower cost.', 'Shops will be able to sell more souvenirs.',
               'The money can be used for cleaning, repairs and transport that benefit both residents and visitors.'],
    'ex': ['Ms. Rossi と Source C：清掃・修繕・バス増便に使われる → ④。']},
   {'no': 5, 'prompt': 'Which is the most suitable conclusion?', 'pts': 4, 'ans': 3,
    'choices': ['Towns should stop caring about residents, because tourism is important.', 'Fees are useless because visitors always find a way to avoid them.',
               'An entry fee can help protect a town if it is easy to pay, fair to different visitors, and the money is used in a way people can see.', 'Every town should charge at least twenty euros.'],
    'ex': ['Emi（払い方の分かりやすさ）、Tom（若者への配慮）、Ms. Rossi（お金の使い道）を踏まえる → ③。']},
  ]}]}

PARTS_B2 = [P7, P8]
