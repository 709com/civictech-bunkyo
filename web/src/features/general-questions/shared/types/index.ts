export type GeneralQuestionTopic = {
  title: string;
  question_summary: string;
  answer_summary: string;
  answerer_role: string;
  answerer_name: string;
  block_summary?: string | null;
};

export type GeneralQuestion = {
  id: string;
  council_session_id: string;
  questioner_name: string;
  questioner_party: string | null;
  questioner_number: number | null;
  session_day: number;
  question_order: number;
  /** 会議の日付（YYYY-MM-DD）。データベースからは必ず入る（開発用の見本データには無い） */
  meeting_date?: string | null;
  summary: string | null;
  topics: GeneralQuestionTopic[];
  raw_text: string | null;
  source_url: string | null;
  /**
   * 会議録の種類（seishiki＝正式版／sokuhou＝速報版）。データベースからは必ず入る（開発用の見本データには無い）。
   * 「速報」の印（site.config.ts の features.showSourceTypeBadge）に使う
   */
  source_type?: string | null;
  publish_status: string;
  created_at: string;
  updated_at: string;
};

/** 一般質問のある定例会（定例会どうしの切り替えに使う） */
export type SessionWithQuestions = {
  id: string;
  name: string;
  slug: string;
  start_date: string;
};

/**
 * 「その後」の状態。評価ではなく、起きた事実だけを表す。
 * データベースの決まり（check 制約）と同じ4つ。「未確認」は値として持たない（記録が無い論点＝未確認）。
 */
export type FollowupStatus = "answer_only" | "in_plan" | "budgeted" | "started";

/** 一般質問の論点ごとの「その後」の記録（公開側で使う列だけ） */
export type QuestionFollowup = {
  id: string;
  general_question_id: string;
  /** 論点の位置（topics の何番目か。先頭が0） */
  topic_index: number;
  /** 記録したときの論点の見出しの写し */
  topic_title: string;
  status: string;
  /** その出来事が起きた日（YYYY-MM-DD）。分からなければ null */
  occurred_on: string | null;
  evidence_title: string;
  evidence_url: string;
  /** 人が資料を確かめた日（YYYY-MM-DD） */
  checked_on: string;
};

/** 一般質問のテーマ（人が決める。公開側で使う列だけ） */
export type QuestionTheme = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  display_order: number;
};

/** 論点とテーマの結び付け（公開側で使う列だけ） */
export type QuestionTopicThemeLink = {
  id: string;
  theme_id: string;
  general_question_id: string;
  /** 論点の位置（topics の何番目か。先頭が0） */
  topic_index: number;
  /** 付けたときの論点の見出しの写し */
  topic_title: string;
};
