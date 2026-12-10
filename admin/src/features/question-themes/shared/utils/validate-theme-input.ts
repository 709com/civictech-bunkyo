import type { ThemeFields, ThemeFormValues } from "../types";

/** 1つの論点に付けられるテーマの数（多いと年表がぼやけるため。2026-12-10 の決定） */
export const MAX_THEMES_PER_TOPIC = 2;

export const MAX_THEME_NAME_LENGTH = 30;
export const MAX_THEME_DESCRIPTION_LENGTH = 200;

/** データベースの決まり（check 制約）と同じ形 */
const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export type ValidateThemeResult =
  | { ok: true; fields: ThemeFields }
  | { ok: false; error: string };

/**
 * テーマの入力を確かめる。
 * - 名前は必須（30字まで）
 * - URL用の名前は必須。半角の英小文字・数字・ハイフン（先頭と末尾、連続のハイフンは不可）
 * - 説明は任意（200字まで）
 * - 並び順は0以上の整数（空なら0）
 */
export function validateThemeInput(
  input: ThemeFormValues
): ValidateThemeResult {
  const name = input.name.trim();
  if (!name) return { ok: false, error: "テーマの名前を入力してください" };
  if (name.length > MAX_THEME_NAME_LENGTH) {
    return {
      ok: false,
      error: `テーマの名前は${MAX_THEME_NAME_LENGTH}字までにしてください`,
    };
  }

  const slug = input.slug.trim();
  if (!slug) return { ok: false, error: "URL用の名前を入力してください" };
  if (!SLUG_PATTERN.test(slug)) {
    return {
      ok: false,
      error:
        "URL用の名前は、半角の英小文字・数字・ハイフンで入力してください（例：kosodate）",
    };
  }

  const description = input.description.trim();
  if (description.length > MAX_THEME_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      error: `説明は${MAX_THEME_DESCRIPTION_LENGTH}字までにしてください`,
    };
  }

  const orderText = input.display_order.trim();
  if (orderText && !/^\d{1,6}$/.test(orderText)) {
    return { ok: false, error: "並び順は、0以上の整数で入力してください" };
  }

  return {
    ok: true,
    fields: {
      name,
      slug,
      description: description || null,
      display_order: orderText ? Number(orderText) : 0,
    },
  };
}

/** その論点に、あと1つテーマを付けられるか */
export function canAssignTheme(
  existing: readonly { topic_index: number; theme_id: string }[],
  topicIndex: number,
  themeId: string
): { ok: true } | { ok: false; error: string } {
  const onTopic = existing.filter((l) => l.topic_index === topicIndex);
  if (onTopic.some((l) => l.theme_id === themeId)) {
    return { ok: false, error: "このテーマは、すでにこの論点に付いています" };
  }
  if (onTopic.length >= MAX_THEMES_PER_TOPIC) {
    return {
      ok: false,
      error: `1つの論点に付けられるテーマは${MAX_THEMES_PER_TOPIC}つまでです`,
    };
  }
  return { ok: true };
}
