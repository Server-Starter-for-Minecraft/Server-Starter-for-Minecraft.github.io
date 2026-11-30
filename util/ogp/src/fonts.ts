import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as fontkit from 'fontkit';
import wawoff2 from 'wawoff2';
import { FONT_DIR, WEB_FONT_DIR } from './config';

/**
 * OG 画像の描画に使うフォント
 *
 * - Source Han Sans JP Bold・Simpel（OFL）… `util/ogp/fonts/` に同梱
 * - Mamelon … 規約で 2 次配布が禁止されているため同梱せず，サイトの Web フォント（WOFF2）を
 *   ビルド時に一時ディレクトリへ展開して使う（描画後に削除する）
 */
export interface OgpFonts {
  /** resvg に渡すフォントファイルのパス */
  files: string[];
  /** 見出し（Source Han Sans JP Bold） */
  heading: fontkit.Font;
  /** チップ（Mamelon） */
  chip: fontkit.Font;
  /** 一時ファイルを削除する */
  dispose: () => void;
}

/** SVG の font-family に指定するフォント名 */
export const FONT_FAMILY = {
  heading: 'Source Han Sans JP',
  chip: 'Mamelon',
} as const;

/** フォントのデータを fontkit で開く（複数のフォントを含むコレクションは対象外） */
function openFont(buffer: Buffer, name: string): fontkit.Font {
  const font = fontkit.create(buffer);
  if (!('layout' in font)) throw new Error(`${name}: フォントを読み込めません`);
  return font;
}

/** フォントを読み込む。使い終わったら `dispose` を呼ぶこと */
export async function loadFonts(): Promise<OgpFonts> {
  const tempDir = mkdtempSync(join(tmpdir(), 'ogp-fonts-'));
  try {
    const mamelon = Buffer.from(
      await wawoff2.decompress(
        readFileSync(join(WEB_FONT_DIR, 'Mamelon-4HiRegular.woff2'))
      )
    );
    const mamelonPath = join(tempDir, 'Mamelon.otf');
    writeFileSync(mamelonPath, mamelon);

    const headingPath = join(FONT_DIR, 'SourceHanSansJP-Bold.otf');
    return {
      files: [headingPath, join(FONT_DIR, 'Simpel-Medium.otf'), mamelonPath],
      heading: openFont(readFileSync(headingPath), headingPath),
      chip: openFont(mamelon, 'Mamelon'),
      dispose: () => rmSync(tempDir, { recursive: true, force: true }),
    };
  } catch (e) {
    rmSync(tempDir, { recursive: true, force: true });
    throw e;
  }
}

/**
 * 文字列の幅を測る関数を作る
 *
 * @param fontSize フォントサイズ（SVG の座標系での値）
 * @throws フォントに無い文字を含む場合（描画すると豆腐になるため）
 */
export function measurer(font: fontkit.Font, fontSize: number) {
  return (text: string): number => {
    for (const char of text) {
      const code = char.codePointAt(0)!;
      if (!/\s/.test(char) && !font.hasGlyphForCodePoint(code)) {
        throw new Error(
          `「${text}」の「${char}」はフォント ${font.familyName} に含まれていないため OG 画像に描画できません`
        );
      }
    }
    return (font.layout(text).advanceWidth / font.unitsPerEm) * fontSize;
  };
}
