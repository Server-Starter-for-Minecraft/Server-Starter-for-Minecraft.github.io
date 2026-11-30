import { describe, expect, test } from 'bun:test';
import { escapeHtml, imageUrl, injectHead } from '../src/html';

describe('injectHead', () => {
  const head = '<title>ページ</title>';

  test('圧縮された HTML（引用符なし）の目印をタグに置き換える', () => {
    const html =
      '<head><meta charset=utf-8><meta name=ogp-head content=""></head>';
    expect(injectHead(html, head)).toBe(
      '<head><meta charset=utf-8><title>ページ</title></head>'
    );
  });

  test('引用符付きの目印も置き換える', () => {
    const html = '<head><meta name="ogp-head" content="" /></head>';
    expect(injectHead(html, head)).toBe('<head><title>ページ</title></head>');
  });

  test('置き換えるタグに $ などの特殊な文字があっても，そのまま差し込む', () => {
    const html = '<head><meta name=ogp-head></head>';
    expect(injectHead(html, '<title>$& $1</title>')).toBe(
      '<head><title>$& $1</title></head>'
    );
  });

  test('目印が無い・複数ある場合はエラー', () => {
    expect(() => injectHead('<head></head>', head)).toThrow();
    expect(() =>
      injectHead('<meta name=ogp-head><meta name=ogp-head>', head)
    ).toThrow();
  });
});

describe('escapeHtml', () => {
  test('HTML の特殊文字をエスケープする', () => {
    expect(escapeHtml('Q&A <b>"x"</b>')).toBe(
      'Q&amp;A &lt;b&gt;&quot;x&quot;&lt;/b&gt;'
    );
  });
});

describe('imageUrl', () => {
  test('画像の内容が変わると URL も変わる', () => {
    expect(imageUrl('ogp/a.png', 'aaaaaaaa11')).not.toBe(
      imageUrl('ogp/a.png', 'bbbbbbbb11')
    );
    expect(imageUrl('ogp/a.png', 'aaaaaaaa11')).toStartWith('https://');
  });
});
