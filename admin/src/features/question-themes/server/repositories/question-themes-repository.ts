import "server-only";

import { createAdminClient } from "@mirai-gikai/supabase";
import type {
  Theme,
  ThemeFields,
  ThemeLink,
  ThemePublishStatus,
} from "../../shared/types";

const THEME_COLUMNS =
  "id, slug, name, description, display_order, publish_status";
const LINK_COLUMNS =
  "id, theme_id, general_question_id, topic_index, topic_title, publish_status";

/** テーマの一覧（並び順 → 名前。下書きも含む） */
export async function findAllThemes(): Promise<Theme[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_themes")
    .select(THEME_COLUMNS)
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) {
    throw new Error(`テーマの取得に失敗しました: ${error.message}`);
  }
  return data ?? [];
}

export async function findThemeById(id: string): Promise<Theme | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_themes")
    .select(THEME_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw new Error(`テーマの取得に失敗しました: ${error.message}`);
  }
  return data;
}

export async function findThemeBySlug(slug: string): Promise<Theme | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_themes")
    .select(THEME_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    throw new Error(`テーマの取得に失敗しました: ${error.message}`);
  }
  return data;
}

/** 新しいテーマは、必ず下書きで作る（公開は別の操作） */
export async function createThemeRecord(fields: ThemeFields): Promise<Theme> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_themes")
    .insert({ ...fields, publish_status: "draft" })
    .select(THEME_COLUMNS)
    .single();
  if (error) {
    throw new Error(`テーマの作成に失敗しました: ${error.message}`);
  }
  return data;
}

export async function updateThemeRecord(
  id: string,
  fields: ThemeFields
): Promise<Theme> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_themes")
    .update(fields)
    .eq("id", id)
    .select(THEME_COLUMNS)
    .single();
  if (error) {
    throw new Error(`テーマの更新に失敗しました: ${error.message}`);
  }
  return data;
}

export async function updateThemePublishStatus(
  id: string,
  publishStatus: ThemePublishStatus
): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("question_themes")
    .update({ publish_status: publishStatus })
    .eq("id", id);
  if (error) {
    throw new Error(`公開の状態の変更に失敗しました: ${error.message}`);
  }
}

/** 一般質問に付いた結び付け（下書きも含む） */
export async function findThemeLinksByQuestionIds(
  questionIds: string[]
): Promise<ThemeLink[]> {
  if (questionIds.length === 0) return [];
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_topic_themes")
    .select(LINK_COLUMNS)
    .in("general_question_id", questionIds)
    .order("topic_index", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) {
    throw new Error(`テーマの結び付けの取得に失敗しました: ${error.message}`);
  }
  return data ?? [];
}

export async function findThemeLinkById(id: string): Promise<ThemeLink | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_topic_themes")
    .select(LINK_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw new Error(`テーマの結び付けの取得に失敗しました: ${error.message}`);
  }
  return data;
}

/** 新しい結び付けは、必ず下書きで作る */
export async function createThemeLinkRecord(input: {
  theme_id: string;
  general_question_id: string;
  topic_index: number;
  topic_title: string;
}): Promise<ThemeLink> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_topic_themes")
    .insert({ ...input, publish_status: "draft" })
    .select(LINK_COLUMNS)
    .single();
  if (error) {
    throw new Error(`テーマの結び付けの作成に失敗しました: ${error.message}`);
  }
  return data;
}

export async function updateThemeLinkPublishStatus(
  ids: string[],
  publishStatus: ThemePublishStatus
): Promise<void> {
  if (ids.length === 0) return;
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("question_topic_themes")
    .update({ publish_status: publishStatus })
    .in("id", ids);
  if (error) {
    throw new Error(`公開の状態の変更に失敗しました: ${error.message}`);
  }
}

/** 見出しの写しを書き換える（付け直し）。安全のため、同時に下書きに戻す */
export async function updateThemeLinkTopicTitle(
  id: string,
  topicTitle: string
): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("question_topic_themes")
    .update({ topic_title: topicTitle, publish_status: "draft" })
    .eq("id", id);
  if (error) {
    throw new Error(`見出しの付け直しに失敗しました: ${error.message}`);
  }
}

/** 結び付けを外す（付け間違いを直すため。テーマそのもの・一般質問は消さない） */
export async function deleteThemeLinkRecord(id: string): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("question_topic_themes")
    .delete()
    .eq("id", id);
  if (error) {
    throw new Error(`テーマの結び付けを外せませんでした: ${error.message}`);
  }
}
