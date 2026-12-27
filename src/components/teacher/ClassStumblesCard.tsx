import { aggregateClassStumbles } from '../../utils/weakPoints';
import { formatScope } from '../../utils/reviewSubject';
import type { StudentSummary } from '../../utils/studySummary';

/** クラスでつまずいている大問（授業で取り上げる順の目安） */
export function ClassStumblesCard({ students, subject }: { students: StudentSummary[]; subject: string }) {
  const rows = aggregateClassStumbles(students, subject);
  if (rows.length === 0) return null;
  return (
    <section aria-label="クラスのつまずき" className="bg-[#FFFDF8] rounded-2xl border border-[#E5DCCC] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_2px_0_#E6DCCB]">
      <h2 className="text-sm font-bold text-[#1B2631] mb-1">クラスでつまずいている問題（上位{rows.length}件）</h2>
      <p className="text-xs text-[#6E604C] mb-2 leading-relaxed">復習ノートの記録から、このクラスの科目だけを数えています。</p>
      <ol className="space-y-1.5">
        {rows.map((row) => (
          <li key={row.key} className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="text-sm text-[#1B2631]">{formatScope(row)}</span>
            <span className="text-xs text-[#6B5410]">
              まだ直せていない <strong>{row.stuck}人</strong>／まちがえた {row.missed}人
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
