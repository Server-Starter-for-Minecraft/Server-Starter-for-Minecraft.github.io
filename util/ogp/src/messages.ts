import { ja } from '../../../src/i18n/ja';

/**
 * i18n の文言をドット区切りのキーで取得する（OGP は日本語のみ）
 *
 * @returns 文言。キーが存在しない・文字列でない場合は undefined
 */
export function findMessage(key: string): string | undefined {
  let current: unknown = ja;
  for (const part of key.split('.')) {
    if (typeof current !== 'object' || current === null) return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === 'string' ? current : undefined;
}

/**
 * i18n の文言を取得する。存在しない場合はエラー
 *
 * @param context エラーメッセージに含める情報（ページのパスなど）
 */
export function getMessage(key: string, context: string): string {
  const message = findMessage(key);
  if (message === undefined) {
    throw new Error(`${context}: 文言 "${key}" が src/i18n/ja にありません`);
  }
  return message;
}
