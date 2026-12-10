import type { GeneralQuestionTopic } from "../types";

/** 論点に付けた記録（「その後」の記録・テーマの結び付け）が持つ、付け先の写し */
export type TopicSnapshot = {
  /** 論点の位置（topics の何番目か。先頭が0） */
  topic_index: number;
  /** 付けたときの論点の見出しの写し */
  topic_title: string;
};

/**
 * 付け先の写しが、今の論点と合っているか。
 * 位置が今の論点の数の外にある・見出しが今の見出しと食い違う（作り直された）ときは false。
 * false のものは公開側に出さない（別の論点に付いて見えるのを防ぐ）。
 */
export function isTopicSnapshotCurrent(
  topics: readonly Pick<GeneralQuestionTopic, "title">[],
  snapshot: TopicSnapshot
): boolean {
  const topic = topics[snapshot.topic_index];
  if (!topic) return false;
  return (topic.title ?? "").trim() === snapshot.topic_title.trim();
}
