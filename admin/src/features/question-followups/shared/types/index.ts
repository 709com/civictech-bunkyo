/**
 * 「その後」の状態。評価ではなく、起きた事実だけを表す。
 * データベースの決まり（check 制約）と同じ4つ。「未確認」は値として持たない（記録が無い論点＝未確認）。
 * 公開側（web/src/features/general-questions/shared/utils/followups.ts）と同じ決まり。
 */
export type FollowupStatus = "answer_only" | "in_plan" | "budgeted" | "started";

export type FollowupPublishStatus = "draft" | "published";

/** 「その後」の記録（管理画面で使う。データベースの行と同じ） */
export type Followup = {
  id: string;
  general_question_id: string;
  topic_index: number;
  topic_title: string;
  status: string;
  occurred_on: string | null;
  evidence_title: string;
  evidence_url: string;
  checked_on: string;
  publish_status: string;
};

/** 入力欄の内容（そのままの文字。保存の前に validateFollowupInput で確かめる） */
export type FollowupFormValues = {
  status: string;
  occurred_on: string;
  evidence_title: string;
  evidence_url: string;
  checked_on: string;
};

/** 確かめたあとの、保存する内容 */
export type FollowupFields = {
  status: FollowupStatus;
  occurred_on: string | null;
  evidence_title: string;
  evidence_url: string;
  checked_on: string;
};

export type FollowupTopic = {
  title: string;
};

/** 一覧に出す一般質問（定例会ごと・登壇順） */
export type FollowupQuestionSummary = {
  id: string;
  questioner_name: string;
  questioner_party: string | null;
  session_day: number;
  question_order: number;
  meeting_date: string | null;
  publish_status: string;
  topics: FollowupTopic[];
};

export type FollowupSessionOption = {
  id: string;
  name: string;
  start_date: string;
};

/** 論点ごとの記録の数（作業の進み具合を見るための、内部用の数） */
export type FollowupProgress = {
  topicCount: number;
  /** 公開中の記録が1件以上ある論点の数 */
  publishedTopicCount: number;
  /** 下書きの記録の数 */
  draftCount: number;
};
