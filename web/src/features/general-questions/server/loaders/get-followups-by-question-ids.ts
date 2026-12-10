import "server-only";
import { unstable_cache } from "next/cache";
import { siteConfig } from "@/config/site.config";
import { CACHE_TAGS } from "@/lib/cache-tags";
import type { QuestionFollowup } from "../../shared/types";
import { findPublishedFollowupsByQuestionIds } from "../repositories/question-followups-repository";

/**
 * 公開中の「その後」の記録を取り出す。
 * 切り替え（site.config.ts の features.showQuestionFollowups）が false のあいだは、
 * データベースを見に行かず、空を返す。
 * 渡す ID は、公開中の一般質問のものだけにすること。
 */
export async function getFollowupsByQuestionIds(
  questionIds: string[]
): Promise<QuestionFollowup[]> {
  if (!siteConfig.features.showQuestionFollowups) return [];
  if (questionIds.length === 0) return [];
  // 同じ組み合わせなら同じキャッシュを使うよう、並びをそろえる
  return _getCached([...questionIds].sort());
}

const _getCached = unstable_cache(
  async (questionIds: string[]): Promise<QuestionFollowup[]> => {
    return findPublishedFollowupsByQuestionIds(questionIds);
  },
  ["question-followups-by-question-ids-v1"],
  {
    revalidate: 600,
    tags: [CACHE_TAGS.GENERAL_QUESTIONS],
  }
);
