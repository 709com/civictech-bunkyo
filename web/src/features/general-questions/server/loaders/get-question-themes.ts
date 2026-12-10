import "server-only";
import { unstable_cache } from "next/cache";
import { siteConfig } from "@/config/site.config";
import { CACHE_TAGS } from "@/lib/cache-tags";
import type {
  GeneralQuestion,
  QuestionFollowup,
  QuestionTheme,
  QuestionTopicThemeLink,
} from "../../shared/types";
import type { ThemeTimelineSession } from "../../shared/utils/themes";
import { findPublishedGeneralQuestionsByIds } from "../repositories/general-questions-repository";
import {
  findPublishedThemeLinksByQuestionIds,
  findPublishedThemeLinksByThemeId,
  findPublishedThemes,
  findSessionsByIds,
} from "../repositories/question-themes-repository";
import { getFollowupsByQuestionIds } from "./get-followups-by-question-ids";

const CACHE_OPTIONS = {
  revalidate: 600,
  tags: [CACHE_TAGS.GENERAL_QUESTIONS],
};

/**
 * 公開中のテーマの一覧。
 * 切り替え（site.config.ts の features.showQuestionThemes）が false のあいだは、
 * データベースを見に行かず、空を返す。
 */
export async function getQuestionThemes(): Promise<QuestionTheme[]> {
  if (!siteConfig.features.showQuestionThemes) return [];
  return _getThemes();
}

const _getThemes = unstable_cache(
  async (): Promise<QuestionTheme[]> => findPublishedThemes(),
  ["question-themes-v1"],
  CACHE_OPTIONS
);

/**
 * 一般質問に付いた、公開中の結び付け（質問のページ用）。
 * 渡す ID は、公開中の一般質問のものだけにすること。
 */
export async function getThemeLinksByQuestionIds(
  questionIds: string[]
): Promise<QuestionTopicThemeLink[]> {
  if (!siteConfig.features.showQuestionThemes) return [];
  if (questionIds.length === 0) return [];
  return _getLinksByQuestionIds([...questionIds].sort());
}

const _getLinksByQuestionIds = unstable_cache(
  async (questionIds: string[]): Promise<QuestionTopicThemeLink[]> =>
    findPublishedThemeLinksByQuestionIds(questionIds),
  ["question-theme-links-by-question-ids-v1"],
  CACHE_OPTIONS
);

export type ThemeTimelineData = {
  theme: QuestionTheme;
  links: QuestionTopicThemeLink[];
  /** 結び付けの先の一般質問（公開中のものだけ） */
  questions: GeneralQuestion[];
  sessions: ThemeTimelineSession[];
  followups: QuestionFollowup[];
};

/** テーマのページに要るものをまとめて取り出す。テーマが無い・公開されていなければ null */
export async function getThemeTimelineData(
  slug: string
): Promise<ThemeTimelineData | null> {
  const themes = await getQuestionThemes();
  const theme = themes.find((t) => t.slug === slug);
  if (!theme) return null;

  const { links, questions, sessions } = await _getTimelineSource(theme.id);
  // 公開中の一般質問の ID だけを渡す
  const followups = await getFollowupsByQuestionIds(questions.map((q) => q.id));
  return { theme, links, questions, sessions, followups };
}

const _getTimelineSource = unstable_cache(
  async (themeId: string) => {
    const links = await findPublishedThemeLinksByThemeId(themeId);
    const questions = await findPublishedGeneralQuestionsByIds([
      ...new Set(links.map((l) => l.general_question_id)),
    ]);
    const sessions = await findSessionsByIds([
      ...new Set(questions.map((q) => q.council_session_id)),
    ]);
    return { links, questions, sessions };
  },
  ["question-theme-timeline-source-v1"],
  CACHE_OPTIONS
);
