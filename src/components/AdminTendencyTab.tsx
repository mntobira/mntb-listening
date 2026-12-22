/**
 * 運営の管理画面「学習傾向」タブ。数字は learningTendency.ts の結果を表示するだけ。
 * 単位は「人」ではなく匿名の「端末」。名前・メール・入力した文章は使っていない。
 */
import { Download, Lightbulb, Shapes, Sprout, Link2, Sunrise, Wand2 } from 'lucide-react';
import { Badge, Card, Columns, CsvButton, HBars, StatBox, TONE, CHART_COLORS } from './AdminCharts';
import { buildTendencyCsv, DAY_PART_LABELS, MIN_ANSWERS, MIN_POPULATION, type TendencyReport } from '../utils/learningTendency';

const dl = <Download key="i" size={14} aria-hidden="true" />;
const show = (v: number | null, unit = '') => (v === null ? '—' : `${v}${unit}`);

export function TendencyTab({ t }: { t: TendencyReport }) {
  const enough = t.profiled >= MIN_POPULATION;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <StatBox label="分析した端末" value={`${t.profiled}台`} sub={`${MIN_ANSWERS}問以上`} />
        <StatBox label="対象外" value={`${t.excluded}台`} sub="解答が少ない" />
        <StatBox label="全体の正答率" value={show(t.overallAccPct, '%')} />
      </div>
      <p className="text-xs leading-relaxed text-[#5A6573]">
        匿名の端末ごとに「学び方のクセ」を調べました。1人が複数の端末を使うことも、1台を数人で使うこともあります。
        関係があっても「原因」とは限りません。{MIN_ANSWERS}問未満の端末と、{MIN_POPULATION}台未満の分析は出していません。
      </p>

      <Card title="傾向のまとめ（自動）" icon={<Lightbulb size={16} />} tint="warn">
        <ul className="space-y-2">
          {t.cards.map((c) => (
            <li key={c.title} className={`rounded-2xl border p-3 ${TONE[c.tone].bg} ${TONE[c.tone].bd}`}>
              <p className={`text-xs font-bold ${TONE[c.tone].fg}`}>{c.tone === 'good' ? '👍 ' : c.tone === 'warn' ? '⚠️ ' : c.tone === 'info' ? '💡 ' : ''}{c.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#1C2A39]">{c.text}</p>
            </li>
          ))}
        </ul>
      </Card>

      {enough && (
        <>
          <Card title="学び方のタイプ" icon={<Shapes size={16} />} tint="info" hint="1台が複数のタイプに入ることがあります。右の数字は、そのタイプの端末の正答率（それ以外の端末は括弧内）。">
            <HBars ariaLabel="学び方のタイプの割合" items={t.tags.map((x) => ({
              label: x.tag.label, value: x.count, text: `${x.count}台（${x.sharePct}%）`,
              color: x.tag.tone === 'warn' ? CHART_COLORS[2] : x.tag.tone === 'good' ? CHART_COLORS[1] : CHART_COLORS[0],
              sub: `${x.tag.desc}${x.accPct !== null ? ` ／ 正答率 ${x.accPct}%${x.otherAccPct !== null ? `（他 ${x.otherAccPct}%）` : ''}` : ''}`,
            }))} />
          </Card>

          <Card title="正答率と関係していること" icon={<Link2 size={16} />} tint="good" hint="端末の中央値で「少ない側・多い側」に分け、正答率を比べました。順位相関ρ＝+1に近いほど「多いほど高い」、−1に近いほど「多いほど低い」。">
            <ul className="space-y-2">
              {t.compare.map((r) => (
                <li key={r.id} className="rounded-2xl bg-[#FCF5E9] p-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs font-bold text-[#1C2A39]">{r.label}</span>
                    <Badge tone={r.strength === 'strong' ? 'good' : r.strength === 'weak' ? 'info' : 'muted'}>
                      {r.strength === 'strong' ? '関係が強め' : r.strength === 'weak' ? 'やや関係' : '関係は薄い'}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#3E4C5B]">
                    {r.lowAccPct !== null && r.highAccPct !== null
                      ? <>{r.lowLabel} {r.lowAccPct}%（{r.lowN}台）／ {r.highLabel} {r.highAccPct}%（{r.highN}台）</>
                      : <>2グループに分けるには件数が足りません。</>}
                    {' '}・中央値 {r.median}{r.unit}・ρ {r.rho === null ? '—' : (r.rho > 0 ? '+' : '') + r.rho}
                  </p>
                </li>
              ))}
              {t.compare.length === 0 && <li className="text-xs text-[#5A6573]">まだ比べられる件数がありません。</li>}
            </ul>
          </Card>

          <Card title="続けた日数ごとの正答率" icon={<Sprout size={16} />} tint="good">
            <Columns ariaLabel="続けた日数ごとの正答率" color={CHART_COLORS[1]}
              items={t.continuity.map((c) => ({ label: c.label, value: c.accPct ?? 0, text: c.accPct === null ? '—' : `${c.accPct}%` }))} />
            <p className="text-xs leading-relaxed text-[#5A6573]">端末数と平均の解答数：{t.continuity.map((c) => `${c.label} ${c.devices}台・${show(c.avgAnswers, '問')}`).join(' ／ ')}。正答率は3台以上のグループだけ表示します。</p>
            {t.growth && (
              <p className="rounded-2xl bg-[#FCF5E9] px-3 py-2 text-xs leading-relaxed text-[#1C2A39]">
                伸び：前半より後半の正答率が上がった端末 <b>{t.growth.up}</b>台、ほぼ同じ {t.growth.flat}台、下がった {t.growth.down}台
                （{t.growth.devices}台・平均 {t.growth.avgDeltaPt! >= 0 ? '+' : ''}{t.growth.avgDeltaPt}pt）
              </p>
            )}
          </Card>

          {t.formatSelf.length > 0 && (
            <Card title="自分の平均より得意・苦手な形式" icon={<Wand2 size={16} />} tint="warn" hint="その人の全体の正答率との差（pt）の平均。プラスは得意寄り、マイナスは落ちやすい形式。">
              <HBars ariaLabel="形式ごとの自分比" max={20}
                items={t.formatSelf.map((f) => ({ label: f.label, value: Math.min(20, Math.abs(f.avgDiffPt)), text: `${f.avgDiffPt > 0 ? '+' : ''}${f.avgDiffPt}pt`, color: f.avgDiffPt < 0 ? CHART_COLORS[3] : CHART_COLORS[1], sub: `${f.devices}台` }))} />
            </Card>
          )}

          {t.habits.length > 0 && (
            <Card title="学ぶ時間帯のクセ" icon={<Sunrise size={16} />} tint="info" hint="解いた回の半分以上が同じ時間帯なら、その時間帯型。">
              <HBars ariaLabel="学ぶ時間帯のクセ" items={t.habits.map((h) => ({ label: h.id === 'mixed' ? 'バラバラ' : DAY_PART_LABELS[h.id as keyof typeof DAY_PART_LABELS], value: h.devices, text: `${h.devices}台${h.accPct !== null ? `・正答率 ${h.accPct}%` : ''}` }))} />
            </Card>
          )}
        </>
      )}

      <div className="flex flex-wrap gap-2">
        <CsvButton icon={dl} label="端末ごとの学習プロフィールCSV" name="learning_tendency" make={() => buildTendencyCsv(t)} />
      </div>
    </div>
  );
}
