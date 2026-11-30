import { readFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { loadDefaultJapaneseParser } from 'budoux';
import { IMAGE_SIZE, TEMPLATE_PATH } from './config';
import { FONT_FAMILY, measurer, type OgpFonts } from './fonts';
import { escapeHtml as escapeXml } from './html';
import { layoutHeading } from './layout';

/**
 * OG 画像の配置（テンプレートの viewBox 14174×7441 の座標系。値は原案の SVG から求めたもの）
 */
const LAYOUT = {
  /** 見出しとチップの右端 */
  right: 13797.213,
  heading: {
    fontSize: 733.333,
    /** 下段（1 行のときはこの行）のベースライン */
    bottomBaseline: 6911.774,
    /** 上段と下段のベースラインの間隔（基準のサイズでの値） */
    lineGap: 1111.867,
    /**
     * 各行の最大幅。左側のロゴの線画に重ならない幅にしている
     * （上段は線画の頂点付近に掛かるため狭い）
     */
    maxWidth: { top: 9300, bottom: 10800 },
    /** 下段の最大幅に対してこの割合以下なら 1 行で表示する */
    singleLineRatio: 0.7,
    /** 縮小してよい下限 */
    minScale: 0.7,
  },
  chip: {
    fontSize: 466.667,
    height: 708.661,
    /** 枠の上端から文字のベースラインまで */
    textBaseline: 527.499,
    /** 枠の左端から丸の中心・文字の開始位置まで */
    dotX: 372.475,
    textX: 730.033,
    dotRadius: 206.693,
    /** 文字の終わりから枠の右端まで */
    paddingRight: 152.635,
    /** 枠の最大幅（左側の菱形に重ならない幅） */
    maxWidth: 6000,
    /** 枠の下端から見出しの 1 行目のベースラインまで */
    gapToHeading: 1075.0,
    cornerRadius: 36.475,
    strokeWidth: 20.83,
  },
} as const;

/** OG 画像を描画する */
export class OgpImageRenderer {
  private readonly template = readFileSync(TEMPLATE_PATH, 'utf8');
  private readonly parser = loadDefaultJapaneseParser();
  private readonly measureHeading;
  private readonly measureChip;

  constructor(private readonly fonts: OgpFonts) {
    if (!this.template.includes('<!-- ogp:content -->')) {
      throw new Error(`${TEMPLATE_PATH} に <!-- ogp:content --> がありません`);
    }
    this.measureHeading = measurer(fonts.heading, LAYOUT.heading.fontSize);
    this.measureChip = measurer(fonts.chip, LAYOUT.chip.fontSize);
  }

  /** 見出しの SVG 要素と，1 行目のベースラインを返す */
  private headingSvg(text: string, manual: boolean) {
    const h = LAYOUT.heading;
    const { lines, scale } = layoutHeading(text, manual, {
      measure: this.measureHeading,
      split: (t) => this.parser.parse(t),
      maxWidth: h.maxWidth,
      singleLineRatio: h.singleLineRatio,
      minScale: h.minScale,
    });

    // 下段のベースラインを固定し，上段は縮小に合わせて間隔を詰める
    const baselines = lines.map(
      (_, i) => h.bottomBaseline - (lines.length - 1 - i) * h.lineGap * scale
    );
    const svg = lines
      .map(
        (line, i) =>
          `<text x="${LAYOUT.right}" y="${baselines[i]}" text-anchor="end" ` +
          `font-family="${FONT_FAMILY.heading}" font-weight="700" ` +
          `font-size="${h.fontSize * scale}" fill="#fff">${escapeXml(line)}</text>`
      )
      .join('');
    return { svg, firstBaseline: baselines[0] };
  }

  /** セクション名のチップの SVG 要素（見出しの 1 行目の上に右揃えで置く） */
  private chipSvg(label: string, headingBaseline: number): string {
    const c = LAYOUT.chip;
    const width = c.textX + this.measureChip(label) + c.paddingRight;
    if (width > c.maxWidth) {
      throw new Error(
        `セクション名「${label}」が長すぎて OG 画像のチップに収まりません（layout.header.pages の文言を短くしてください）`
      );
    }
    const x = LAYOUT.right - width;
    const y = headingBaseline - c.gapToHeading - c.height;
    return (
      `<rect x="${x}" y="${y}" width="${width}" height="${c.height}" rx="${c.cornerRadius}" ` +
      `fill="none" stroke="#fff" stroke-width="${c.strokeWidth}"/>` +
      `<circle cx="${x + c.dotX}" cy="${y + c.height / 2}" r="${c.dotRadius}" fill="#7fff00"/>` +
      `<text x="${x + c.textX}" y="${y + c.textBaseline}" font-family="${FONT_FAMILY.chip}" ` +
      `font-size="${c.fontSize}" fill="#fff">${escapeXml(label)}</text>`
    );
  }

  /** ページの SVG を組み立てる */
  svg(heading: { text: string; manual: boolean }, section?: string): string {
    const head = this.headingSvg(heading.text, heading.manual);
    const chip = section ? this.chipSvg(section, head.firstBaseline) : '';
    return this.template.replace('<!-- ogp:content -->', chip + head.svg);
  }

  /** ページの OG 画像（PNG）を描画する */
  render(heading: { text: string; manual: boolean }, section?: string): Buffer {
    const resvg = new Resvg(this.svg(heading, section), {
      fitTo: { mode: 'width', value: IMAGE_SIZE.width },
      font: {
        fontFiles: this.fonts.files,
        loadSystemFonts: false,
        defaultFontFamily: FONT_FAMILY.heading,
      },
    });
    return resvg.render().asPng();
  }
}
