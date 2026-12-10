import "server-only";
import { createAdminClient } from "@mirai-gikai/supabase";
import type { QuestionTheme, QuestionTopicThemeLink } from "../../shared/types";
import type { ThemeTimelineSession } from "../../shared/utils/themes";

/** 公開サイトで使う列だけを取り出す（publish_status など内部管理用の列は持ち出さない） */
const THEME_COLUMNS = "id, slug, name, description, display_order";
const LINK_COLUMNS =
  "id, theme_id, general_question_id, topic_index, topic_title";

/** 公開中のテーマの一覧 */
export async function findPublishedThemes(): Promise<QuestionTheme[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_themes")
    .select(THEME_COLUMNS)
    .eq("publish_status", "published")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch question themes: ${error.message}`);
  }
  return data ?? [];
}

/** 公開中のテーマに付いた、公開中の結び付け */
export async function findPublishedThemeLinksByThemeId(
  themeId: string
): Promise<QuestionTopicThemeLink[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_topic_themes")
    .select(LINK_COLUMNS)
    .eq("theme_id", themeId)
    .eq("publish_status", "published");

  if (error) {
    throw new Error(`Failed to fetch theme links: ${error.message}`);
  }
  return data ?? [];
}

/**
 * 一般質問に付いた、公開中の結び付け。
 * テーマそのものが公開中かどうかは、呼び出し側で公開中のテーマの一覧と突き合わせて確かめる。
 */
export async function findPublishedThemeLinksByQuestionIds(
  questionIds: string[]
): Promise<QuestionTopicThemeLink[]> {
  if (questionIds.length === 0) return [];
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_topic_themes")
    .select(LINK_COLUMNS)
    .in("general_question_id", questionIds)
    .eq("publish_status", "published");

  if (error) {
    throw new Error(`Failed to fetch theme links: ${error.message}`);
  }
  return data ?? [];
}

/** 年表の見出しに使う定例会（名前と開会日） */
export async function findSessionsByIds(
  ids: string[]
): Promise<ThemeTimelineSession[]> {
  if (ids.length === 0) return [];
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("council_sessions")
    .select("id, name, start_date")
    .in("id", ids);

  if (error) {
    throw new Error(`Failed to fetch council sessions: ${error.message}`);
  }
  return data ?? [];
}
