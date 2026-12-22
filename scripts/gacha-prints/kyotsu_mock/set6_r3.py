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
  'instr': 'You are preparing slides for a presentation on sleep and health, using the following article.',
  'blocks': [
   ('box', [
    ('title', 'Why Teenagers Feel Sleepy in the Morning'),
    ('p', 'Many teenagers are accused of laziness simply because they cannot get out of bed in the morning. Scientists, however, have offered a very different explanation. During adolescence, the internal body clock gradually shifts: the brain begins to release melatonin, the hormone that makes us feel sleepy, about one or two hours later than it did in childhood. '
          'As a result, a fifteen-year-old who feels perfectly alert at 11 p.m. is not necessarily being irresponsible. His or her body is simply not yet prepared for sleep.'),
    ('p', 'The difficulty is that most schools start early, whereas the amount of sleep that adolescents require does not decrease. According to most specialists, people aged 14 to 17 need between eight and ten hours of sleep every night. Surveys conducted in several countries, however, indicate that a considerable proportion of students sleep for considerably less than that on school days. '
          'In one large study of more than 2,000 high school students, those who regularly slept for fewer than seven hours were far more likely to report academic difficulties than those who slept for nine. The consequences extend well beyond mood: tired students find it harder to concentrate, to memorise new information and to control their emotions, and athletes who sleep less are at greater risk of injury.'),
    ('p', 'Several common habits make the situation worse. The first is exposure to bright light before bedtime. Light from phones, tablets and computers signals to the brain that it is still daytime, which delays the release of melatonin even further. The second is caffeine. Coffee, tea and energy drinks can remain in the body for six hours or more, so a drink at dinner time may still be affecting a student at midnight. '
          'The third is the habit of \"catching up\" on weekends. Sleeping until noon on Sunday may feel pleasant, but it pushes the body clock back still further, and on Monday morning the student feels as if he or she has just travelled across several time zones.'),
    ('p', 'What, then, can teenagers do? Specialists recommend going to bed and getting up at roughly the same time every day, including weekends, with a difference of no more than an hour or so. Switching off screens thirty to sixty minutes before bed, and keeping the bedroom dark and cool, are also beneficial. '
          'A short nap of 20 to 30 minutes in the afternoon can improve alertness, but a long nap late in the day may make it more difficult to fall asleep at night. Regular physical exercise during the day is similarly helpful, although vigorous exercise immediately before bedtime can have the opposite effect, since it raises body temperature and keeps the brain active.'),
    ('p', 'Some schools have responded by changing their timetables. After a school in Scotland moved its first lesson from 8:30 to 9:30, teachers reported that fewer students arrived late and that more of them said they felt awake during the first class. '
          'Researchers who monitored the results over two years concluded that the change was particularly beneficial for students who lived far from school. Not every school can adopt such a policy, however, because of bus schedules and club activities. In the meantime, the most realistic solution is for each student to make small adjustments — and to be reminded that feeling sleepy in the morning is a matter of biology, not of character.'),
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
   ], 'keep'),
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
 'gist': ['テーマ「観光客が多すぎる町は、入場料（観光税）を取るべきか」。記事（オーバーツーリズムと入場料の導入例）、グラフ（住民が困っていること）、6人の意見、補足資料。',
          'エッセイの構成メモ（Step 1〜3）を完成させる。Reason 3 は構成メモ内に出てくるので、資料の「お金の使い道」に着目する。'],
 'vocab': ['overtourism 観光公害', 'entry fee 入場料', 'resident 住民', 'income 収入', 'crowded 混雑した', 'preserve 守る'],
 'sections': [{
  'instr': 'You are writing an essay on whether popular tourist sites should charge admission fees. You have collected the following materials.',
  'blocks': [
   ('box', [
    ('h', 'Source A — Article'),
    ('p', 'Several of the world\'s most celebrated destinations now receive many times more visitors than they have residents. In one historic harbour town in southern Europe, approximately 3,000 people live in the centre, yet more than two million tourists arrive every year. '
          'Residents report that the narrow streets become so congested during the summer months that it takes thirty minutes to reach a shop that is only five minutes away. Accommodation costs have also risen dramatically, because a growing number of apartments are rented to tourists, and young families who grew up in the town increasingly discover that they can no longer afford to remain there. Local organisations have repeatedly described the situation as unsustainable, and several long-established businesses that served residents have already been forced to close.'),
    ('p', 'The municipal council considered several alternatives before deciding on a fee. Restricting the number of tour buses was rejected because it would have been difficult to enforce, and a complete prohibition of short-term rentals was regarded as unrealistic, since many property owners depend on that additional income. Advocates of a daily fee argued that it was the simplest possible means of discouraging unnecessary visits without preventing people from coming altogether, and that it would also provide a dependable source of financing for public services.'),
    ('p', 'Last year the town introduced a daily entry fee of five euros for visitors who do not stay overnight. Hotel guests and local residents are exempt from the compulsory payment. After one year, the number of day visitors had fallen by approximately 12%, and the town had collected 1.8 million euros. '
          'However, some shopkeepers maintain that their revenues have declined, and some tourists have complained that the system is unnecessarily complicated. Environmental organisations have welcomed the decision, but experts emphasise that the effectiveness of a fee depends on its price, on how convenient it is to pay, and on how transparently the revenue is spent. They also warn that a fee alone cannot resolve the problem if visitor numbers continue increasing in different seasons, and that cooperation between neighbouring regions may eventually be necessary.'),
   ]),
   ('bar', {'title': 'What causes the most trouble for residents? (Residents, n = 400, up to two answers)', 'cats': ['Crowded streets', 'High rent', 'Noise', 'Litter', 'Few shops for locals'],
            'series': [[62, 48, 35, 27, 19]], 'unit': '%', 'maxv': 70, 'step': 10}),
   ('box', [
    ('h', 'Source B — Opinions'),
    ('pl', '**Marta (resident):** I genuinely love my town, but in summer I can hardly leave my apartment. A small fee would at least encourage people to consider whether a visit is really necessary, and it would demonstrate that the town takes our everyday lives seriously. I do not want tourists to disappear; I simply want a community in which my grandmother can still walk to the supermarket without being pushed aside by enormous groups of visitors.'),
    ('pl', '**Mr. Costa (shop owner):** Tourism is absolutely essential to my business. If we charge visitors, some will inevitably choose alternative destinations, and I will lose customers. In my opinion, a more effective approach would be to distribute visitors throughout the year, for example by organising traditional festivals in spring and autumn, when the streets are considerably quieter and many shops have extremely few customers. Reducing congestion should not mean damaging the local economy.'),
    ('pl', '**Emi (tourist from Japan):** Five euros is not a large amount, but I was dissatisfied when I could not discover where to pay. If the revenue is used to keep the town clean and safe, I believe that most international visitors would accept the fee. What matters most to me is that the system is transparent and that the information is available in multiple languages, including English.'),
    ('pl', '**Tom (university student):** Budget travellers like me may stop coming, which would be extremely unfortunate. A fairer alternative might be to reduce the fee for students, or to charge more on the busiest days. After all, young people will be the travellers of the future, and it would be a pity to discourage them from experiencing different cultures and traditions.'),
    ('pl', '**Ms. Rossi (city official):** The fee is not intended to keep people away but to protect the town. The income pays for street cleaning, the maintenance of historic buildings and additional bus services, all of which significantly improve conditions for residents and tourists alike. We will publish a detailed report every year so that everybody can verify how the income has actually been spent, and we are prepared to reconsider the amount if the evidence suggests that it is unreasonable.'),
    ('pl', '**Dr. Bianchi (researcher in tourism):** Evidence from other destinations suggests that a fee on its own seldom eliminates overcrowding. Its principal value lies in financing the public services and infrastructure that large numbers of visitors require. Consequently, whether a fee succeeds should be judged not only by how many people it discourages, but also by whether the community regards the money as being used responsibly.'),
   ]),
   ('box', [
    ('h', 'Source C — How the money was used (last year)'),
    ('table', [['Use', 'Amount (million euros)'], ['Street cleaning and rubbish collection', '0.7'], ['Repairs to historic buildings', '0.6'], ['Additional buses for residents', '0.3'], ['Administration of the fee system', '0.2']], [110, 64]),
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
    'choices': ['Tourists should be prohibited from all old towns.', 'Popular towns should introduce an entry fee and use it to protect the town.', 'Businesses should close during the summer.', 'Fees should be charged exclusively to residents.'],
    'ex': ['題名 \"A Fee to Protect Our Towns\" → ②。']},
   {'no': 2, 'prompt': 'Choose **two** pieces of evidence that support Reason 1. (The order does not matter.)', 'pts': 4, 'ans': [3, 4], 'any_order': True,
    'choices': ['Hotel guests do not have to pay the fee.', 'Most tourists said the system was complicated.', 'A short walk can take thirty minutes in summer.',
               '62% of residents said crowded streets are their biggest problem.', 'Shop owners lost money.'],
    'ans_text': '③・④（順不同）',
    'ex': ['③ 夏は5分の道のりに30分。④ グラフで混雑が62％で最多。', '① ② ⑤ は Reason 1（住民の困りごと）の根拠ではない。']},
   {'no': 3, 'prompt': 'Which is the best evidence for Reason 2?', 'pts': 3, 'ans': 1,
    'choices': ['After one year, the number of day visitors fell by about 12%.', 'Five euros is a small amount for tourists.', 'Mr. Costa wants to spread visitors across the year.', 'Accommodation in the town is expensive.'],
    'ex': ['入場料の導入後、日帰り客が約12％減った → ①。']},
   {'no': 4, 'prompt': 'Which is the best Reason 3, supported by Source B and Source C?', 'pts': 3, 'ans': 4,
    'choices': ['Visitors will be able to enter the town for free.', 'Tom will be able to travel at lower cost.', 'Shops will be able to sell more souvenirs.',
               'The money can be used for cleaning, repairs and transport that benefit both residents and visitors.'],
    'ex': ['Ms. Rossi と Source C：清掃・修繕・バス増便に使われる → ④。']},
   {'no': 5, 'prompt': 'Which is the most suitable conclusion?', 'pts': 4, 'ans': 3,
    'choices': ['Towns should stop caring about residents, because tourism is important.', 'Fees are completely useless because visitors always find a way to avoid them.',
               'An entry fee can help protect a town if it is easy to pay, fair to different visitors, and the money is used in a way people can see.', 'Every destination should charge at least twenty euros.'],
    'ex': ['Emi（払い方の分かりやすさ）、Tom（若者への配慮）、Ms. Rossi（お金の使い道）を踏まえる → ③。']},
  ]}]}

PARTS_B2 = [P7, P8]
