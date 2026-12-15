import "server-only";

import type { Followup, FollowupQuestionSummary } from "../../shared/types";
import {
  findFollowupsByQuestionIds,
  findGeneralQuestionById,
} from "../repositories/question-followups-repository";

export type FollowupEditorData = {
  question: FollowupQuestionSummary & { council_session_id: string };
  followups: Followup[];
};

/** 一般質問1件と、その「その後」の記録（下書きも含む） */
export async function loadFollowupEditor(
  questionId: string
): Promise<FollowupEditorData | null> {
  const question = await findGeneralQuestionById(questionId);
  if (!question) return null;
  const followups = await findFollowupsByQuestionIds([question.id]);
  return { question, followups };
}
