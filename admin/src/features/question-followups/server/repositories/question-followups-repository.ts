import "server-only";

import { createAdminClient } from "@mirai-gikai/supabase";
import type {
  Followup,
  FollowupFields,
  FollowupPublishStatus,
  FollowupQuestionSummary,
  FollowupSessionOption,
  FollowupTopic,
} from "../../shared/types";

const FOLLOWUP_COLUMNS =
  "id, general_question_id, topic_index, topic_title, status, occurred_on, evidence_title, evidence_url, checked_on, publish_status";

const QUESTION_COLUMNS =
  "id, council_session_id, questioner_name, questioner_party, session_day, question_order, meeting_date, publish_status, topics";

/** topics（JSON）から、見出しだけを取り出す。形が違うものは見出しなしとして扱う */
function toTopics(value: unknown): FollowupTopic[] {
  if (!Array.isArray(value)) return [];
  return value.map((t) => ({
    title:
      t && typeof t === "object" && "title" in t && typeof t.title === "string"
        ? t.title
        : "",
  }));
}

/** 一般質問のある定例会（新しい順） */
export async function findSessionsWithGeneralQuestions(): Promise<
  FollowupSessionOption[]
> {
  const supabase = createAdminClient();
  const { data: rows, error: qErr } = await supabase
    .from("general_questions")
    .select("council_session_id");
  if (qErr) {
    throw new Error(`一般質問の取得に失敗しました: ${qErr.message}`);
  }
  const ids = [...new Set((rows ?? []).map((r) => r.council_session_id))];
  if (ids.length === 0) return [];

  const { data, error } = await supabase
    .from("council_sessions")
    .select("id, name, start_date")
    .in("id", ids)
    .order("start_date", { ascending: false });
  if (error) {
    throw new Error(`定例会の取得に失敗しました: ${error.message}`);
  }
  return data ?? [];
}

/** 定例会の一般質問（登壇順。下書きも含む） */
export async function findGeneralQuestionsBySession(
  sessionId: string
): Promise<FollowupQuestionSummary[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("general_questions")
    .select(QUESTION_COLUMNS)
    .eq("council_session_id", sessionId)
    .order("meeting_date", { ascending: true })
    .order("session_day", { ascending: true })
    .order("question_order", { ascending: true });
  if (error) {
    throw new Error(`一般質問の取得に失敗しました: ${error.message}`);
  }
  return (data ?? []).map((row) => ({ ...row, topics: toTopics(row.topics) }));
}

export async function findGeneralQuestionById(
  id: string
): Promise<(FollowupQuestionSummary & { council_session_id: string }) | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("general_questions")
    .select(QUESTION_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw new Error(`一般質問の取得に失敗しました: ${error.message}`);
  }
  if (!data) return null;
  return { ...data, topics: toTopics(data.topics) };
}

/** 一般質問の「その後」の記録（下書きも含む） */
export async function findFollowupsByQuestionIds(
  questionIds: string[]
): Promise<Followup[]> {
  if (questionIds.length === 0) return [];
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_followups")
    .select(FOLLOWUP_COLUMNS)
    .in("general_question_id", questionIds)
    .order("topic_index", { ascending: true })
    .order("occurred_on", { ascending: true, nullsFirst: false })
    .order("checked_on", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) {
    throw new Error(`「その後」の記録の取得に失敗しました: ${error.message}`);
  }
  return data ?? [];
}

export async function findFollowupById(id: string): Promise<Followup | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_followups")
    .select(FOLLOWUP_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw new Error(`「その後」の記録の取得に失敗しました: ${error.message}`);
  }
  return data;
}

/** 新しい記録は、必ず下書きで作る（公開は別の操作） */
export async function createFollowupRecord(input: {
  general_question_id: string;
  topic_index: number;
  topic_title: string;
  fields: FollowupFields;
}): Promise<Followup> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_followups")
    .insert({
      general_question_id: input.general_question_id,
      topic_index: input.topic_index,
      topic_title: input.topic_title,
      ...input.fields,
      publish_status: "draft",
    })
    .select(FOLLOWUP_COLUMNS)
    .single();
  if (error) {
    throw new Error(`「その後」の記録の作成に失敗しました: ${error.message}`);
  }
  return data;
}

export async function updateFollowupRecord(
  id: string,
  fields: FollowupFields
): Promise<Followup> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_followups")
    .update(fields)
    .eq("id", id)
    .select(FOLLOWUP_COLUMNS)
    .single();
  if (error) {
    throw new Error(`「その後」の記録の更新に失敗しました: ${error.message}`);
  }
  return data;
}

export async function updateFollowupPublishStatus(
  id: string,
  publishStatus: FollowupPublishStatus
): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("question_followups")
    .update({ publish_status: publishStatus })
    .eq("id", id);
  if (error) {
    throw new Error(`公開の状態の変更に失敗しました: ${error.message}`);
  }
}

/** 見出しの写しを書き換える（付け直し）。安全のため、同時に下書きに戻す */
export async function updateFollowupTopicTitle(
  id: string,
  topicTitle: string
): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("question_followups")
    .update({ topic_title: topicTitle, publish_status: "draft" })
    .eq("id", id);
  if (error) {
    throw new Error(`見出しの付け直しに失敗しました: ${error.message}`);
  }
}
