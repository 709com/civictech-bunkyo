import { notFound } from "next/navigation";
import { isUuid } from "@/features/general-question-search/shared/utils/parse-search-params";
import { ThemeAssignView } from "@/features/question-themes/server/components/theme-assign-view";
import { loadThemeAssign } from "@/features/question-themes/server/loaders/load-theme-admin";

interface QuestionThemeAssignPageProps {
  params: Promise<{ questionId: string }>;
}

export default async function QuestionThemeAssignPage({
  params,
}: QuestionThemeAssignPageProps) {
  const { questionId } = await params;
  // ID の形をしていない値は、データベースに問い合わせずに「見つからない」にする
  if (!isUuid(questionId)) notFound();

  const data = await loadThemeAssign(questionId);
  if (!data) notFound();

  return <ThemeAssignView data={data} />;
}
