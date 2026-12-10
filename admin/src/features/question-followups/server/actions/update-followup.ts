"use server";

import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { getErrorMessage } from "@/lib/utils/get-error-message";
import type { FollowupFormValues } from "../../shared/types";
import { todayInJapan } from "../../shared/utils/followup-progress";
import { validateFollowupInput } from "../../shared/utils/validate-followup-input";
import {
  findFollowupById,
  updateFollowupRecord,
} from "../repositories/question-followups-repository";
import { refreshFollowupViews } from "../utils/refresh-followup-views";

export type UpdateFollowupInput = FollowupFormValues & { id: string };

/** 「その後」の記録の中身を直す（公開の状態と、付け先の論点は変えない） */
export async function updateFollowup(input: UpdateFollowupInput) {
  try {
    await requireAdmin();

    const validated = validateFollowupInput(input, todayInJapan());
    if (!validated.ok) return { error: validated.error };

    const existing = await findFollowupById(input.id);
    if (!existing) return { error: "記録が見つかりません" };

    const data = await updateFollowupRecord(input.id, validated.fields);

    await refreshFollowupViews(existing.general_question_id);
    return { data };
  } catch (error) {
    console.error("Update followup error:", error);
    return {
      error: getErrorMessage(error, "記録の更新中にエラーが発生しました"),
    };
  }
}
