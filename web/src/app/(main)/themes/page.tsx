import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import { ListOrderNotice } from "@/features/general-questions/server/components/list-order-notice";
import { ThemeList } from "@/features/general-questions/server/components/theme-list";
import { ThemeNotice } from "@/features/general-questions/server/components/theme-notice";
import { getQuestionThemes } from "@/features/general-questions/server/loaders/get-question-themes";

export const metadata: Metadata = {
  title: `テーマ別の歩み | ${siteConfig.siteName}`,
  description: `${siteConfig.councilName}の一般質問で取り上げられた論点を、テーマごとに年表の形で掲載しています。`,
};

/**
 * テーマの一覧。
 * 切り替え（features.showQuestionThemes）が false のあいだは、存在しないページと同じ扱い。
 */
export default async function ThemesPage() {
  if (!siteConfig.features.showQuestionThemes) {
    notFound();
  }
  const themes = await getQuestionThemes();

  return (
    <Container className="py-8">
      <div className="mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm text-mirai-text-secondary hover:text-mirai-text"
        >
          <ChevronLeft className="w-4 h-4" />
          トップに戻る
        </Link>
      </div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-mirai-text">テーマ別の歩み</h1>
        <p className="mt-2 text-sm text-mirai-text-secondary">
          一般質問で取り上げられた論点を、テーマごとに、定例会の古い順・登壇した順に並べています。
        </p>
        <ThemeNotice />
        <ListOrderNotice />
      </div>
      <ThemeList themes={themes} />
    </Container>
  );
}
