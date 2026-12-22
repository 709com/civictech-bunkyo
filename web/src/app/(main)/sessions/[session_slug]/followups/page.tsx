import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import { getCouncilSessionBySlug } from "@/features/council-sessions/server/loaders/get-council-session-by-slug";
import { FollowupFilterNav } from "@/features/general-questions/server/components/followup-filter-nav";
import { FollowupNotice } from "@/features/general-questions/server/components/followup-notice";
import { ListOrderNotice } from "@/features/general-questions/server/components/list-order-notice";
import { SessionFollowupList } from "@/features/general-questions/server/components/session-followup-list";
import { SessionSwitcher } from "@/features/general-questions/server/components/session-switcher";
import { getFollowupsByQuestionIds } from "@/features/general-questions/server/loaders/get-followups-by-question-ids";
import { getGeneralQuestionsBySession } from "@/features/general-questions/server/loaders/get-general-questions-by-session";
import { getSessionsWithQuestions } from "@/features/general-questions/server/loaders/get-sessions-with-questions";
import { parseFollowupFilter } from "@/features/general-questions/shared/utils/followups";

type Props = {
  params: Promise<{ session_slug: string }>;
  searchParams: Promise<{ status?: string | string[] }>;
};

export async function generateMetadata({ params }: Props) {
  const { session_slug } = await params;
  const session = siteConfig.features.showQuestionFollowups
    ? await getCouncilSessionBySlug(session_slug)
    : null;

  if (!session) {
    return { title: "定例会が見つかりません" };
  }

  return {
    title: `${session.name}の一般質問 その後の記録 | ${siteConfig.siteName}`,
    description: `${session.name}の一般質問で取り上げられた論点について、その後の区の動きを、区の公表資料で確かめられた範囲で載せています（登壇順）。`,
  };
}

/**
 * 定例会ごとの「その後の記録」の一覧（質問の追跡帳）。
 * 切り替え（features.showQuestionFollowups）が false のあいだは、存在しないページと同じ扱い。
 */
export default async function SessionFollowupsPage({
  params,
  searchParams,
}: Props) {
  if (!siteConfig.features.showQuestionFollowups) {
    notFound();
  }

  const [{ session_slug }, { status }] = await Promise.all([
    params,
    searchParams,
  ]);
  const session = await getCouncilSessionBySlug(session_slug);

  if (!session) {
    notFound();
  }

  const filter = parseFollowupFilter(status);
  const slug = session.slug ?? session_slug;

  const [questions, sessions] = await Promise.all([
    getGeneralQuestionsBySession(session.id),
    getSessionsWithQuestions(),
  ]);
  const followups = await getFollowupsByQuestionIds(questions.map((q) => q.id));

  return (
    <Container className="py-8">
      <div className="mb-4">
        <Link
          href={`/sessions/${slug}/questions`}
          className="inline-flex items-center gap-1 text-sm text-mirai-text-secondary hover:text-mirai-text"
        >
          <ChevronLeft className="w-4 h-4" />
          一般質問の一覧に戻る
        </Link>
      </div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-mirai-text">
          {session.name}の一般質問　その後の記録
        </h1>
        <p className="mt-2 text-sm text-mirai-text-secondary">
          一般質問で取り上げられた論点ごとに、その後の区の動きを、区の公表資料で確かめられた範囲で載せています。並びは一般質問の一覧と同じ、日付順・登壇した順です。
        </p>
        <FollowupNotice />
        <ListOrderNotice />
      </div>
      <FollowupFilterNav sessionSlug={slug} current={filter} />
      <SessionFollowupList
        questions={questions}
        followups={followups}
        filter={filter}
      />
      <SessionSwitcher
        sessions={sessions}
        currentSlug={slug}
        target="followups"
      />
    </Container>
  );
}
