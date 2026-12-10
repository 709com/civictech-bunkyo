import "server-only";

import type {
  FollowupProgress,
  FollowupQuestionSummary,
  FollowupSessionOption,
} from "../../shared/types";
import { summarizeFollowupProgress } from "../../shared/utils/followup-progress";
import {
  findFollowupsByQuestionIds,
  findGeneralQuestionsBySession,
  findSessionsWithGeneralQuestions,
} from "../repositories/question-followups-repository";

export type FollowupQuestionListData = {
  sessions: FollowupSessionOption[];
  /** いま選んでいる定例会。定例会が1つも無ければ null */
  selectedSessionId: string | null;
  questions: (FollowupQuestionSummary & { progress: FollowupProgress })[];
};

/**
 * 「その後」の記録の入力先を選ぶ一覧。
 * 定例会の指定が無い・見つからないときは、いちばん新しい定例会を選ぶ。
 */
export async function loadFollowupQuestionList(
  sessionId: string | null
): Promise<FollowupQuestionListData> {
  const sessions = await findSessionsWithGeneralQuestions();
  const selected = sessions.find((s) => s.id === sessionId) ?? sessions[0];
  if (!selected) {
    return { sessions, selectedSessionId: null, questions: [] };
  }

  const questions = await findGeneralQuestionsBySession(selected.id);
  const followups = await findFollowupsByQuestionIds(
    questions.map((q) => q.id)
  );

  return {
    sessions,
    selectedSessionId: selected.id,
    questions: questions.map((q) => ({
      ...q,
      progress: summarizeFollowupProgress(
        q.topics,
        followups.filter((f) => f.general_question_id === q.id)
      ),
    })),
  };
}
