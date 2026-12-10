"use server";

import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { findGeneralQuestionById } from "@/features/question-followups/server/repositories/question-followups-repository";
import { getErrorMessage } from "@/lib/utils/get-error-message";
import { canAssignTheme } from "../../shared/utils/validate-theme-input";
import {
  createThemeLinkRecord,
  findThemeById,
  findThemeLinksByQuestionIds,
} from "../repositories/question-themes-repository";
import { refreshThemeViews } from "../utils/refresh-theme-views";

/**
 * 論点にテーマを付ける（下書きとして）。1つの論点に2つまで。
 * 論点の見出しの写しは、画面から受け取らず、データベースの今の見出しから取る。
 */
export async function assignTheme(input: {
  general_question_id: string;
  topic_index: number;
  theme_id: string;
}) {
  try {
    await requireAdmin();

    const question = await findGeneralQuestionById(input.general_question_id);
    if (!question) return { error: "一般質問が見つかりません" };

    const topic = Number.isInteger(input.topic_index)
      ? question.topics[input.topic_index]
      : undefined;
    if (!topic) return { error: "論点が見つかりません" };

    const theme = await findThemeById(input.theme_id);
    if (!theme) return { error: "テーマが見つかりません" };

    const existing = await findThemeLinksByQuestionIds([question.id]);
    const check = canAssignTheme(existing, input.topic_index, theme.id);
    if (!check.ok) return { error: check.error };

    const data = await createThemeLinkRecord({
      theme_id: theme.id,
      general_question_id: question.id,
      topic_index: input.topic_index,
      topic_title: topic.title,
    });

    await refreshThemeViews(question.id);
    return { data };
  } catch (error) {
    console.error("Assign theme error:", error);
    return {
      error: getErrorMessage(error, "テーマを付ける途中でエラーが発生しました"),
    };
  }
}
