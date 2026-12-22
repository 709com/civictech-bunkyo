import { isUuid } from "@/features/general-question-search/shared/utils/parse-search-params";
import { FollowupQuestionListView } from "@/features/question-followups/server/components/followup-question-list-view";
import { loadFollowupQuestionList } from "@/features/question-followups/server/loaders/load-followup-question-list";

interface QuestionFollowupsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function QuestionFollowupsPage({
  searchParams,
}: QuestionFollowupsPageProps) {
  const { session } = await searchParams;
  const sessionId = Array.isArray(session) ? session[0] : session;
  // ID の形をしていない値は使わない（いちばん新しい定例会を表示する）
  const data = await loadFollowupQuestionList(
    sessionId && isUuid(sessionId) ? sessionId : null
  );

  return <FollowupQuestionListView data={data} />;
}
