import { mockGeneralQuestions } from "@/app/dev/_lib/mock-data";
import { QuestionChatView } from "@/features/general-questions/client/components/question-chat-view";
import { FollowupFilterNav } from "@/features/general-questions/server/components/followup-filter-nav";
import { FollowupNotice } from "@/features/general-questions/server/components/followup-notice";
import { SessionFollowupList } from "@/features/general-questions/server/components/session-followup-list";
import type { QuestionFollowup } from "@/features/general-questions/shared/types";
import {
  groupFollowupsByTopic,
  parseFollowupFilter,
} from "@/features/general-questions/shared/utils/followups";

/**
 * 「その後の記録」の見本。
 * 議員名・論点・資料は、すべて開発用の作りもの（mock-data.ts と、下の見本の記録）。実在の記録ではない。
 */
const q1 = mockGeneralQuestions[0];
const q2 = mockGeneralQuestions[1];

const mockFollowups: QuestionFollowup[] = [
  {
    id: "f-001",
    general_question_id: q1.id,
    topic_index: 0,
    topic_title: q1.topics[0].title,
    status: "in_plan",
    occurred_on: "2026-01-15",
    evidence_title: "（見本）子育て支援計画 素案 24ページ",
    evidence_url: "https://example.com/plan.pdf",
    checked_on: "2026-12-10",
  },
  {
    id: "f-002",
    general_question_id: q1.id,
    topic_index: 0,
    topic_title: q1.topics[0].title,
    status: "budgeted",
    occurred_on: "2026-02-05",
    evidence_title: "（見本）令和8年度 予算案の概要 12ページ",
    evidence_url: "https://example.com/budget.pdf",
    checked_on: "2026-12-10",
  },
  {
    id: "f-003",
    general_question_id: q1.id,
    topic_index: 1,
    topic_title: q1.topics[1].title,
    status: "answer_only",
    occurred_on: null,
    evidence_title: "（見本）本会議の会議録",
    evidence_url: "https://example.com/minutes",
    checked_on: "2026-12-10",
  },
  {
    id: "f-004",
    general_question_id: q2.id,
    topic_index: 0,
    topic_title: q2.topics[0].title,
    status: "started",
    occurred_on: "2026-04-01",
    evidence_title: "（見本）区報 4月10日号 3面",
    evidence_url: "https://example.com/kuhou.pdf",
    checked_on: "2026-12-10",
  },
];

type Props = {
  searchParams: Promise<{ status?: string | string[] }>;
};

export default async function FollowupsPreviewPage({ searchParams }: Props) {
  const { status } = await searchParams;
  const filter = parseFollowupFilter(status);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-2xl font-bold text-mirai-text">
        その後の記録（見本）
      </h1>
      <p className="mb-8 text-sm text-mirai-text-secondary">
        議員名・論点・資料は、すべて開発用の作りものです。
      </p>

      <h2 className="mb-3 text-lg font-bold text-mirai-text">
        1. 質問のページ（論点ごとの欄）
      </h2>
      <div className="mb-4">
        <FollowupNotice />
      </div>
      <QuestionChatView
        topics={q1.topics}
        followupsByTopic={groupFollowupsByTopic(
          q1.topics,
          mockFollowups.filter((f) => f.general_question_id === q1.id)
        )}
      />

      <h2 className="mb-3 mt-12 text-lg font-bold text-mirai-text">
        2. 定例会ごとの一覧
      </h2>
      <p className="mb-3 text-xs text-mirai-text-secondary">
        （見本では、絞り込みのリンクは本番のページへ向きます）
      </p>
      <FollowupFilterNav sessionSlug="sample" current={filter} />
      <SessionFollowupList
        questions={[q1, q2]}
        followups={mockFollowups}
        filter={filter}
      />
    </div>
  );
}
