"use server";

import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { getErrorMessage } from "@/lib/utils/get-error-message";
import type { ThemeFormValues } from "../../shared/types";
import { validateThemeInput } from "../../shared/utils/validate-theme-input";
import {
  createThemeRecord,
  findThemeById,
  findThemeBySlug,
  updateThemeRecord,
} from "../repositories/question-themes-repository";
import { refreshThemeViews } from "../utils/refresh-theme-views";

/** テーマを足す（id なし・下書きで作る）／直す（id あり・公開の状態は変えない） */
export async function saveTheme(input: ThemeFormValues & { id?: string }) {
  try {
    await requireAdmin();

    const validated = validateThemeInput(input);
    if (!validated.ok) return { error: validated.error };

    if (input.id) {
      const existing = await findThemeById(input.id);
      if (!existing) return { error: "テーマが見つかりません" };
    }

    const sameSlug = await findThemeBySlug(validated.fields.slug);
    if (sameSlug && sameSlug.id !== input.id) {
      return { error: "同じURL用の名前のテーマが、すでにあります" };
    }

    const data = input.id
      ? await updateThemeRecord(input.id, validated.fields)
      : await createThemeRecord(validated.fields);

    await refreshThemeViews();
    return { data };
  } catch (error) {
    console.error("Save theme error:", error);
    return {
      error: getErrorMessage(error, "テーマの保存中にエラーが発生しました"),
    };
  }
}
