"use server";

import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { getErrorMessage } from "@/lib/utils/get-error-message";
import type { FollowupFormValues } from "../../shared/types";
import { todayInJapan } from "../../shared/utils/followup-progress";
import { validateFollowupInput } from "../../shared/utils/validate-followup-input";
import {
  createFollowupRecord,
  findGeneralQuestionById,
} from "../repositories/question-followups-repository";
import { refreshFollowupViews } from "../utils/refresh-followup-views";

export type CreateFollowupInput = FollowupFormValues & {
  general_question_id: string;
  topic_index: number;
};

/**
 * 「その後」の記録を、下書きとして足す。
 * 論点の見出しの写しは、画面から受け取らず、データベースの今の見出しから取る。
 */
export async function createFollowup(input: CreateFollowupInput) {
  try {
    await requireAdmin();

    const validated = validateFollowupInput(input, todayInJapan());
    if (!validated.ok) return { error: validated.error };

    const question = await findGeneralQuestionById(input.general_question_id);
    if (!question) return { error: "一般質問が見つかりません" };

    const topic = Number.isInteger(input.topic_index)
      ? question.topics[input.topic_index]
      : undefined;
    if (!topic) return { error: "論点が見つかりません" };

    const data = await createFollowupRecord({
      general_question_id: question.id,
      topic_index: input.topic_index,
      topic_title: topic.title,
      fields: validated.fields,
    });

    await refreshFollowupViews(question.id);
    return { data };
  } catch (error) {
    console.error("Create followup error:", error);
    return {
      error: getErrorMessage(error, "記録の作成中にエラーが発生しました"),
    };
  }
}
