import { describe, expect, test } from 'bun:test';
import { type HeadingLayoutOptions, layoutHeading } from '../src/layout';

// 1 文字 = 幅 100 として測り，1 文字ずつ改行できるものとする
const options: HeadingLayoutOptions = {
  measure: (text) => [...text].length * 100,
  split: (text) => [...text],
  maxWidth: { top: 900, bottom: 1100 },
  singleLineRatio: 0.7,
  minScale: 0.7,
};
const width = (line: string) => options.measure(line);

describe('layoutHeading', () => {
  test('短い見出しは 1 行で表示する', () => {
    expect(layoutHeading('ロードマップ', false, options)).toEqual({
      lines: ['ロードマップ'],
      scale: 1,
    });
  });

  test('長い見出しは文字を欠かさず 2 行に分け，各行が最大幅に収まる', () => {
    // 1 行（下段の最大幅の 7 割）を超え，2 行なら収まる長さ
    const text = 'あ'.repeat(18);
    const { lines, scale } = layoutHeading(text, false, options);

    expect(lines).toHaveLength(2);
    expect(lines.join('')).toBe(text);
    expect(scale).toBe(1);
    expect(width(lines[0])).toBeLessThanOrEqual(options.maxWidth.top);
    expect(width(lines[1])).toBeLessThanOrEqual(options.maxWidth.bottom);
  });

  test('2 行でも収まらない場合は，収まるように縮小する', () => {
    const text = 'あ'.repeat(24);
    const { lines, scale } = layoutHeading(text, false, options);

    expect(scale).toBeLessThan(1);
    expect(scale).toBeGreaterThanOrEqual(options.minScale);
    expect(width(lines[0]) * scale).toBeLessThanOrEqual(options.maxWidth.top);
    expect(width(lines[1]) * scale).toBeLessThanOrEqual(
      options.maxWidth.bottom
    );
  });

  test('縮小の下限を超えて長い見出しはエラー', () => {
    expect(() => layoutHeading('あ'.repeat(40), false, options)).toThrow(
      'ogTitle'
    );
  });

  test('改行位置を指定した見出しは，その位置で改行する', () => {
    expect(
      layoutHeading('マイクラサーバーを\n起動しよう', true, options).lines
    ).toEqual(['マイクラサーバーを', '起動しよう']);
  });

  test('改行位置を指定した見出しが 3 行以上ならエラー', () => {
    expect(() => layoutHeading('あ\nい\nう', true, options)).toThrow();
  });
});
