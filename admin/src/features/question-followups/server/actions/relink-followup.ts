"use server";

import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { getErrorMessage } from "@/lib/utils/get-error-message";
import {
  findFollowupById,
  findGeneralQuestionById,
  updateFollowupTopicTitle,
} from "../repositories/question-followups-repository";
import { refreshFollowupViews } from "../utils/refresh-followup-views";

/**
 * 見出しが変わった論点に、記録を付け直す（見出しの写しを、今の見出しに書き換える）。
 * 人が「同じ論点だ」と確かめたうえで押す。安全のため、付け直した記録は下書きに戻る。
 */
export async function relinkFollowup(input: { id: string }) {
  try {
    await requireAdmin();

    const existing = await findFollowupById(input.id);
    if (!existing) return { error: "記録が見つかりません" };

    const question = await findGeneralQuestionById(
      existing.general_question_id
    );
    if (!question) return { error: "一般質問が見つかりません" };

    const topic = question.topics[existing.topic_index];
    if (!topic) {
      return {
        error:
          "この位置に論点がありません（論点の数が変わっています）。記録は下書きのまま残ります",
      };
    }

    await updateFollowupTopicTitle(existing.id, topic.title);

    await refreshFollowupViews(question.id);
    return { success: true };
  } catch (error) {
    console.error("Relink followup error:", error);
    return {
      error: getErrorMessage(error, "付け直しの途中でエラーが発生しました"),
    };
  }
}
