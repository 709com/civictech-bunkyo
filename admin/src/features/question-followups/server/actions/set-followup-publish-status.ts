"use server";

import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { getErrorMessage } from "@/lib/utils/get-error-message";
import type { FollowupPublishStatus } from "../../shared/types";
import { isFollowupLinked } from "../../shared/utils/followup-progress";
import {
  findFollowupById,
  findGeneralQuestionById,
  updateFollowupPublishStatus,
} from "../repositories/question-followups-repository";
import { refreshFollowupViews } from "../utils/refresh-followup-views";

/**
 * 「その後」の記録を、公開する／下書きに戻す。
 * 見出しの写しが今の論点の見出しと食い違う記録は、公開できない（先に付け直す）。
 */
export async function setFollowupPublishStatus(input: {
  id: string;
  publish_status: FollowupPublishStatus;
}) {
  try {
    await requireAdmin();

    if (
      input.publish_status !== "draft" &&
      input.publish_status !== "published"
    ) {
      return { error: "公開の状態が正しくありません" };
    }

    const existing = await findFollowupById(input.id);
    if (!existing) return { error: "記録が見つかりません" };

    if (input.publish_status === "published") {
      const question = await findGeneralQuestionById(
        existing.general_question_id
      );
      if (!question) return { error: "一般質問が見つかりません" };
      if (!isFollowupLinked(question.topics, existing)) {
        return {
          error:
            "論点の見出しが、記録したときから変わっています。内容を確かめて、付け直してから公開してください",
        };
      }
    }

    await updateFollowupPublishStatus(input.id, input.publish_status);

    await refreshFollowupViews(existing.general_question_id);
    return { success: true };
  } catch (error) {
    console.error("Set followup publish status error:", error);
    return {
      error: getErrorMessage(error, "公開の状態の変更中にエラーが発生しました"),
    };
  }
}
