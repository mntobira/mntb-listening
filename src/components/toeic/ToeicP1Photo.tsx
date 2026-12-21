/**
 * TOEIC Part 1（写真描写）の写真表示（2026-12-21）
 *
 * public/toeic_listening_p1/<トラックID>.jpg を表示する。
 * ファイルがまだ無いとき（画像は別途 AI 画像生成で作る）は「写真は準備中です」の枠を出し、演習は続けられる。
 * 採点後は、写真の内容の一言説明（alt）を写真の下に出す。
 */
import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface Props {
  url: string;
  /** 写真の内容の日本語一言説明（読み上げ・準備中のときの代わりにも使う） */
  alt: string;
  /** 採点後は説明文を写真の下にも出す */
  showCaption: boolean;
}

export function ToeicP1Photo({ url, alt, showCaption }: Props): React.ReactElement {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const failed = failedUrl === url;
  return (
    <figure className="tp-photo" data-toeic-photo data-missing={failed || undefined}>
      {failed ? (
        <div className="tp-photo-missing" role="img" aria-label={`写真は準備中です。${alt}`}>
          <ImageOff size={28} aria-hidden="true" />
          <span>写真は準備中です</span>
        </div>
      ) : (
        <img
          className="tp-photo-img"
          src={url}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailedUrl(url)}
        />
      )}
      {showCaption && <figcaption className="tp-photo-cap">{alt}</figcaption>}
    </figure>
  );
}
