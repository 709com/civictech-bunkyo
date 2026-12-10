import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import { FollowupNotice } from "@/features/general-questions/server/components/followup-notice";
import { ListOrderNotice } from "@/features/general-questions/server/components/list-order-notice";
import { ThemeNotice } from "@/features/general-questions/server/components/theme-notice";
import { ThemeTimeline } from "@/features/general-questions/server/components/theme-timeline";
import { getThemeTimelineData } from "@/features/general-questions/server/loaders/get-question-themes";
import { buildThemeTimeline } from "@/features/general-questions/shared/utils/themes";

type Props = {
  params: Promise<{ slug: string }>;
};

/** URL に使える形（半角の英小文字・数字・ハイフン）でなければ、データベースを見に行かない */
const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

async function loadTheme(slug: string) {
  if (!siteConfig.features.showQuestionThemes) return null;
  if (!SLUG_PATTERN.test(slug)) return null;
  return getThemeTimelineData(slug);
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const data = await loadTheme(slug);

  if (!data) {
    return { title: "テーマが見つかりません" };
  }

  return {
    title: `${data.theme.name} | テーマ別の歩み | ${siteConfig.siteName}`,
    description: `${siteConfig.councilName}の一般質問で取り上げられた「${data.theme.name}」に関する論点を、定例会の古い順・登壇した順に掲載しています。`,
  };
}

/**
 * テーマごとの年表（テーマ別の歩み）。
 * 切り替え（features.showQuestionThemes）が false のあいだは、存在しないページと同じ扱い。
 */
export default async function ThemeDetailPage({ params }: Props) {
  const { slug } = await params;
  const data = await loadTheme(slug);

  if (!data) {
    notFound();
  }

  const showFollowups = siteConfig.features.showQuestionFollowups;
  const groups = buildThemeTimeline(
    data.questions,
    data.sessions,
    data.links,
    data.followups
  );

  return (
    <Container className="py-8 max-w-2xl">
      <div className="mb-4">
        <Link
          href="/themes"
          className="inline-flex items-center gap-1 text-sm text-mirai-text-secondary hover:text-mirai-text"
        >
          <ChevronLeft className="w-4 h-4" />
          テーマの一覧に戻る
        </Link>
      </div>
      <div className="mb-6">
        <p className="text-xs text-mirai-text-secondary">テーマ別の歩み</p>
        <h1 className="text-2xl font-bold text-mirai-text">
          {data.theme.name}
        </h1>
        {data.theme.description && (
          <p className="mt-2 text-sm text-mirai-text-secondary">
            {data.theme.description}
          </p>
        )}
        <ThemeNotice />
        {showFollowups && <FollowupNotice />}
        <ListOrderNotice />
      </div>
      <ThemeTimeline groups={groups} showFollowups={showFollowups} />
    </Container>
  );
}
