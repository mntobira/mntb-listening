import React, { useEffect, useState } from 'react';
import { getLoadedChoiceTranslations, loadChoiceTranslations, lookupChoiceJa } from './choiceJa';

/** 選択肢（英語）の和訳を1行で添える。辞書に無い・日本語の選択肢のときは何も出さない。 */
export function ChoiceJa({ text, className = '' }: { text: string | undefined | null; className?: string }) {
  const [dict, setDict] = useState<Record<string, string> | null>(getLoadedChoiceTranslations());
  useEffect(() => {
    if (dict) return;
    let alive = true;
    loadChoiceTranslations().then((d) => { if (alive) setDict(d); });
    return () => { alive = false; };
  }, [dict]);
  const ja = lookupChoiceJa(dict, text);
  if (!ja) return null;
  return <span className={`choice-ja block text-xs font-normal text-gray-500 leading-snug mt-0.5 ${className}`} data-choice-ja>{ja}</span>;
}
