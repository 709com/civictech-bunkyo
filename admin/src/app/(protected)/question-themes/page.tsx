import { isUuid } from "@/features/general-question-search/shared/utils/parse-search-params";
import { ThemeAdminView } from "@/features/question-themes/server/components/theme-admin-view";
import { loadThemeAdmin } from "@/features/question-themes/server/loaders/load-theme-admin";

interface QuestionThemesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function QuestionThemesPage({
  searchParams,
}: QuestionThemesPageProps) {
  const { session } = await searchParams;
  const sessionId = Array.isArray(session) ? session[0] : session;
  // ID の形をしていない値は使わない（いちばん新しい定例会を表示する）
  const data = await loadThemeAdmin(
    sessionId && isUuid(sessionId) ? sessionId : null
  );

  return <ThemeAdminView data={data} />;
}
