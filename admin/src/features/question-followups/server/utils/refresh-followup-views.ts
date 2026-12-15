import "server-only";

import { revalidatePath } from "next/cache";
import {
  invalidateWebCache,
  WEB_CACHE_TAGS,
} from "@/lib/utils/cache-invalidation";

/** 管理画面の表示と、公開側のキャッシュを新しくする */
export async function refreshFollowupViews(questionId: string) {
  revalidatePath("/question-followups");
  revalidatePath(`/question-followups/${questionId}`);
  await invalidateWebCache([WEB_CACHE_TAGS.GENERAL_QUESTIONS]);
}
