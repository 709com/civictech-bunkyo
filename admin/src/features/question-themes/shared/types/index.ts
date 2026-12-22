export type ThemePublishStatus = "draft" | "published";

/** テーマ（管理画面で使う。データベースの行と同じ） */
export type Theme = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  display_order: number;
  publish_status: string;
};

/** 論点とテーマの結び付け（管理画面で使う） */
export type ThemeLink = {
  id: string;
  theme_id: string;
  general_question_id: string;
  topic_index: number;
  topic_title: string;
  publish_status: string;
};

/** テーマの入力欄の内容（そのままの文字。保存の前に validateThemeInput で確かめる） */
export type ThemeFormValues = {
  name: string;
  slug: string;
  description: string;
  display_order: string;
};

/** 確かめたあとの、保存する内容 */
export type ThemeFields = {
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
};
