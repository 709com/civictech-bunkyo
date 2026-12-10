import "server-only";
import { createAdminClient } from "@mirai-gikai/supabase";
import type { QuestionFollowup } from "../../shared/types";

/**
 * 公開サイトで使う列だけを取り出す（QuestionFollowup 型と同じ並び）。
 * publish_status など内部管理用の列は、公開側には持ち出さない。
 */
const FOLLOWUP_COLUMNS =
  "id, general_question_id, topic_index, topic_title, status, occurred_on, evidence_title, evidence_url, checked_on";

/**
 * 公開中の「その後」の記録を、一般質問の ID で取り出す。
 * 渡す ID は、公開中の一般質問のものだけにすること（呼び出し側で公開中かを確かめる）。
 */
export async function findPublishedFollowupsByQuestionIds(
  questionIds: string[]
): Promise<QuestionFollowup[]> {
  if (questionIds.length === 0) return [];
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("question_followups")
    .select(FOLLOWUP_COLUMNS)
    .in("general_question_id", questionIds)
    .eq("publish_status", "published")
    .order("general_question_id", { ascending: true })
    .order("topic_index", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch question followups: ${error.message}`);
  }
  return data ?? [];
}
