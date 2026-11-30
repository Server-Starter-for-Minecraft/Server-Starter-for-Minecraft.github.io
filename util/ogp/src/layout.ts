/**
 * OG 画像の見出しの改行と縮小を決める処理（フォントや描画に依存しない純粋な処理）
 */

/** 文字列の幅を返す関数（基準のフォントサイズでの幅） */
export type Measure = (text: string) => number;

export interface HeadingLayoutOptions {
  /** 文字列の幅を測る */
  measure: Measure;
  /** 文字列を改行してよい単位（文節など）に分ける */
  split: (text: string) => string[];
  /** 1 行目（上段）・2 行目（下段）の最大幅。1 行のときは下段に置く */
  maxWidth: { top: number; bottom: number };
  /** 下段の最大幅に対してこの割合以下の幅なら，改行せず 1 行で表示する */
  singleLineRatio: number;
  /** 収まらない場合に縮小してよい下限の倍率 */
  minScale: number;
}

export interface HeadingLayout {
  /** 表示する行（1 行または 2 行。上から順） */
  lines: string[];
  /** フォントサイズの倍率（1 = 基準のサイズ） */
  scale: number;
}

/** 行ごとの最大幅（1 行のときは下段の幅を使う） */
function maxWidthsFor(lineCount: number, o: HeadingLayoutOptions): number[] {
  return lineCount === 1
    ? [o.maxWidth.bottom]
    : [o.maxWidth.top, o.maxWidth.bottom];
}

/** 各行の幅が最大幅に対してどれだけはみ出すか（最大の比率。1 以下なら収まる） */
function overflowRatio(lines: string[], o: HeadingLayoutOptions): number {
  const max = maxWidthsFor(lines.length, o);
  return Math.max(...lines.map((line, i) => o.measure(line) / max[i]));
}

/** 収まるように倍率を決める。下限を下回る場合はエラー */
function fit(lines: string[], o: HeadingLayoutOptions): HeadingLayout {
  const ratio = overflowRatio(lines, o);
  const scale = ratio <= 1 ? 1 : 1 / ratio;
  if (scale < o.minScale) {
    throw new Error(
      `見出し「${lines.join(' / ')}」が長すぎて OG 画像に収まりません。` +
        'ページ情報の ogTitle で短い文言（改行位置を \\n で指定）を設定してください'
    );
  }
  return { lines, scale };
}

/**
 * 見出しの行と倍率を決める
 *
 * - 文言に改行（`\n`）がある場合は，その位置で改行する（最大 2 行）
 * - 改行が無い場合は，短ければ 1 行，そうでなければ文節の区切りで 2 行に分ける。
 *   分け方は，各行の幅が最大幅に対して最も余裕のある（上下の釣り合いが取れた）ものを選ぶ
 * - 最大幅に収まらない場合は縮小し，下限を下回る場合はエラー
 */
export function layoutHeading(
  text: string,
  manual: boolean,
  o: HeadingLayoutOptions
): HeadingLayout {
  if (manual || text.includes('\n')) {
    const lines = text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line);
    if (lines.length === 0 || lines.length > 2) {
      throw new Error(`見出し「${text}」は 1〜2 行にしてください`);
    }
    return fit(lines, o);
  }

  const single = text.trim();
  if (o.measure(single) <= o.maxWidth.bottom * o.singleLineRatio) {
    return { lines: [single], scale: 1 };
  }

  const segments = o.split(single);
  let best: string[] | undefined;
  let bestRatio = Infinity;
  for (let i = 1; i < segments.length; i++) {
    const lines = [
      segments.slice(0, i).join('').trim(),
      segments.slice(i).join('').trim(),
    ];
    const ratio = overflowRatio(lines, o);
    if (ratio < bestRatio) {
      best = lines;
      bestRatio = ratio;
    }
  }

  // 区切れない（1 文節のみ）場合は 1 行のまま縮小する
  return fit(best ?? [single], o);
}
