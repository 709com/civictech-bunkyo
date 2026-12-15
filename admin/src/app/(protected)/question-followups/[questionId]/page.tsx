import { notFound } from "next/navigation";
import { isUuid } from "@/features/general-question-search/shared/utils/parse-search-params";
import { FollowupEditorView } from "@/features/question-followups/server/components/followup-editor-view";
import { loadFollowupEditor } from "@/features/question-followups/server/loaders/load-followup-editor";

interface QuestionFollowupEditorPageProps {
  params: Promise<{ questionId: string }>;
}

export default async function QuestionFollowupEditorPage({
  params,
}: QuestionFollowupEditorPageProps) {
  const { questionId } = await params;
  // ID の形をしていない値は、データベースに問い合わせずに「見つからない」にする
  if (!isUuid(questionId)) notFound();

  const data = await loadFollowupEditor(questionId);
  if (!data) notFound();

  return <FollowupEditorView data={data} />;
}
