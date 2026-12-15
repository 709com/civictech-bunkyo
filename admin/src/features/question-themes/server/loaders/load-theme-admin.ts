import "server-only";

import {
  findGeneralQuestionById,
  findGeneralQuestionsBySession,
  findSessionsWithGeneralQuestions,
} from "@/features/question-followups/server/repositories/question-followups-repository";
import type {
  FollowupQuestionSummary,
  FollowupSessionOption,
} from "@/features/question-followups/shared/types";
import type { Theme, ThemeLink } from "../../shared/types";
import {
  findAllThemes,
  findThemeLinksByQuestionIds,
} from "../repositories/question-themes-repository";

export type ThemeAdminData = {
  themes: Theme[];
  sessions: FollowupSessionOption[];
  /** いま選んでいる定例会。定例会が1つも無ければ null */
  selectedSessionId: string | null;
  questions: (FollowupQuestionSummary & {
    /** テーマが1つ以上付いている論点の数（内部用） */
    taggedTopicCount: number;
    draftLinkCount: number;
  })[];
};

/** テーマの一覧と、テーマを付ける一般質問を選ぶ一覧（定例会ごと・登壇順） */
export async function loadThemeAdmin(
  sessionId: string | null
): Promise<ThemeAdminData> {
  const [themes, sessions] = await Promise.all([
    findAllThemes(),
    findSessionsWithGeneralQuestions(),
  ]);
  const selected = sessions.find((s) => s.id === sessionId) ?? sessions[0];
  if (!selected) {
    return { themes, sessions, selectedSessionId: null, questions: [] };
  }

  const questions = await findGeneralQuestionsBySession(selected.id);
  const links = await findThemeLinksByQuestionIds(questions.map((q) => q.id));

  return {
    themes,
    sessions,
    selectedSessionId: selected.id,
    questions: questions.map((q) => {
      const own = links.filter((l) => l.general_question_id === q.id);
      return {
        ...q,
        taggedTopicCount: new Set(own.map((l) => l.topic_index)).size,
        draftLinkCount: own.filter((l) => l.publish_status !== "published")
          .length,
      };
    }),
  };
}

export type ThemeAssignData = {
  question: FollowupQuestionSummary & { council_session_id: string };
  themes: Theme[];
  links: ThemeLink[];
};

/** 一般質問1件と、テーマの一覧、付いている結び付け */
export async function loadThemeAssign(
  questionId: string
): Promise<ThemeAssignData | null> {
  const question = await findGeneralQuestionById(questionId);
  if (!question) return null;
  const [themes, links] = await Promise.all([
    findAllThemes(),
    findThemeLinksByQuestionIds([question.id]),
  ]);
  return { question, themes, links };
}
