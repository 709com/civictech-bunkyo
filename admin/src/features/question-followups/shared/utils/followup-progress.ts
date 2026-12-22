import type { Followup, FollowupProgress, FollowupTopic } from "../types";

/** 記録の見出しの写しが、今の論点の見出しと合っているか（合わない記録は公開側に出ない） */
export function isFollowupLinked(
  topics: readonly FollowupTopic[],
  followup: Pick<Followup, "topic_index" | "topic_title">
): boolean {
  const topic = topics[followup.topic_index];
  if (!topic) return false;
  return (topic.title ?? "").trim() === followup.topic_title.trim();
}

/** 一般質問1件の、作業の進み具合（内部用。公開側には出さない） */
export function summarizeFollowupProgress(
  topics: readonly FollowupTopic[],
  followups: readonly Pick<
    Followup,
    "topic_index" | "topic_title" | "publish_status"
  >[]
): FollowupProgress {
  const publishedTopics = new Set<number>();
  let draftCount = 0;
  for (const f of followups) {
    if (f.publish_status !== "published") {
      draftCount += 1;
      continue;
    }
    if (isFollowupLinked(topics, f)) publishedTopics.add(f.topic_index);
  }
  return {
    topicCount: topics.length,
    publishedTopicCount: publishedTopics.size,
    draftCount,
  };
}

/** 今日の日付（日本時間）を YYYY-MM-DD で返す */
export function todayInJapan(now: Date = new Date()): string {
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}
