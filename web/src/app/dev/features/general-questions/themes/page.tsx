import { mockGeneralQuestions } from "@/app/dev/_lib/mock-data";
import { QuestionChatView } from "@/features/general-questions/client/components/question-chat-view";
import { ThemeList } from "@/features/general-questions/server/components/theme-list";
import { ThemeNotice } from "@/features/general-questions/server/components/theme-notice";
import { ThemeTimeline } from "@/features/general-questions/server/components/theme-timeline";
import type {
  QuestionFollowup,
  QuestionTheme,
  QuestionTopicThemeLink,
} from "@/features/general-questions/shared/types";
import {
  buildThemeTimeline,
  groupThemesByTopic,
} from "@/features/general-questions/shared/utils/themes";

/**
 * 「テーマ別の歩み」の見本。
 * 議員名・論点・テーマ・資料は、すべて開発用の作りもの。実在の記録ではない。
 */
const q1 = { ...mockGeneralQuestions[0], meeting_date: "2025-09-10" };
const q2 = {
  ...mockGeneralQuestions[1],
  council_session_id: "session-sample-2",
  meeting_date: "2026-02-10",
};

const themes: QuestionTheme[] = [
  {
    id: "t-1",
    slug: "sample-a",
    name: "（見本）テーマA",
    description: "見本の説明です。どんな論点を入れるかを書きます。",
    display_order: 1,
  },
  {
    id: "t-2",
    slug: "sample-b",
    name: "（見本）テーマB",
    description: null,
    display_order: 2,
  },
];

const links: QuestionTopicThemeLink[] = [
  {
    id: "l-1",
    theme_id: "t-1",
    general_question_id: q1.id,
    topic_index: 0,
    topic_title: q1.topics[0].title,
  },
  {
    id: "l-2",
    theme_id: "t-1",
    general_question_id: q1.id,
    topic_index: 2,
    topic_title: q1.topics[2].title,
  },
  {
    id: "l-3",
    theme_id: "t-1",
    general_question_id: q2.id,
    topic_index: 0,
    topic_title: q2.topics[0].title,
  },
  {
    id: "l-4",
    theme_id: "t-2",
    general_question_id: q1.id,
    topic_index: 0,
    topic_title: q1.topics[0].title,
  },
];

const followups: QuestionFollowup[] = [
  {
    id: "f-001",
    general_question_id: q1.id,
    topic_index: 0,
    topic_title: q1.topics[0].title,
    status: "budgeted",
    occurred_on: "2026-02-05",
    evidence_title: "（見本）令和8年度 予算案の概要 12ページ",
    evidence_url: "https://example.com/budget.pdf",
    checked_on: "2026-12-10",
  },
];

const sessions = [
  {
    id: q1.council_session_id,
    name: "（見本）令和7年9月定例議会",
    start_date: "2025-09-01",
  },
  {
    id: q2.council_session_id,
    name: "（見本）令和8年2月定例議会",
    start_date: "2026-02-01",
  },
];

export default function ThemesPreviewPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-2xl font-bold text-mirai-text">
        テーマ別の歩み（見本）
      </h1>
      <p className="mb-8 text-sm text-mirai-text-secondary">
        議員名・論点・テーマ・資料は、すべて開発用の作りものです。
      </p>

      <h2 className="mb-3 text-lg font-bold text-mirai-text">
        1. テーマの一覧
      </h2>
      <div className="mb-4">
        <ThemeNotice />
      </div>
      <ThemeList themes={themes} />

      <h2 className="mb-3 mt-12 text-lg font-bold text-mirai-text">
        2. テーマごとの年表（テーマA）
      </h2>
      <ThemeTimeline
        groups={buildThemeTimeline(
          [q1, q2],
          sessions,
          links.filter((l) => l.theme_id === "t-1"),
          followups
        )}
        showFollowups
      />

      <h2 className="mb-3 mt-12 text-lg font-bold text-mirai-text">
        3. 質問のページ（論点に付いたテーマ）
      </h2>
      <QuestionChatView
        topics={q1.topics.slice(0, 1)}
        themesByTopic={groupThemesByTopic(
          q1.topics,
          links.filter((l) => l.general_question_id === q1.id),
          themes
        )}
      />
    </div>
  );
}
