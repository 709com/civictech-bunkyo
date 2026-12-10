import type {
  GeneralQuestion,
  QuestionFollowup,
  QuestionTheme,
  QuestionTopicThemeLink,
} from "../types";
import { groupFollowupsByTopic } from "./followups";
import { compareBySpeakingOrder } from "./speaking-order";
import { isTopicSnapshotCurrent } from "./topic-snapshot";

/**
 * 一般質問の「テーマ別の歩み」の決まり。
 *
 * - テーマは人が付ける（キーワードなどで自動では付けない）。
 * - 並びは「定例会の古い順 → 登壇順 → 質問の中の論点の順」で固定。
 * - 議員ごとの件数・割合・順位は出さない。評価の言葉は出さない。
 */

/** テーマを一覧の順に並べる（並び順の小さい順 → 名前の順）。元の配列は変えない */
export function sortThemes<
  T extends Pick<QuestionTheme, "display_order" | "name">,
>(themes: readonly T[]): T[] {
  return [...themes].sort((a, b) =>
    a.display_order !== b.display_order
      ? a.display_order - b.display_order
      : a.name.localeCompare(b.name, "ja")
  );
}

export type TopicThemeChip = Pick<QuestionTheme, "slug" | "name">;

/**
 * 質問のページ用：論点ごとに、付いているテーマをまとめる（キーは論点の位置）。
 * 付け先の写しが今の論点と合わない結び付け・一覧に無い（公開されていない）テーマは出さない。
 */
export function groupThemesByTopic(
  topics: GeneralQuestion["topics"],
  links: readonly QuestionTopicThemeLink[],
  themes: readonly QuestionTheme[]
): Record<number, TopicThemeChip[]> {
  const themeById = new Map(themes.map((t) => [t.id, t]));
  const grouped: Record<number, QuestionTheme[]> = {};
  for (const link of links) {
    const theme = themeById.get(link.theme_id);
    if (!theme) continue;
    if (!isTopicSnapshotCurrent(topics, link)) continue;
    const list = grouped[link.topic_index] ?? [];
    if (!list.some((t) => t.id === theme.id)) list.push(theme);
    grouped[link.topic_index] = list;
  }
  const result: Record<number, TopicThemeChip[]> = {};
  for (const [index, list] of Object.entries(grouped)) {
    result[Number(index)] = sortThemes(list).map(({ slug, name }) => ({
      slug,
      name,
    }));
  }
  return result;
}

export type ThemeTimelineSession = {
  id: string;
  name: string;
  start_date: string;
};

export type ThemeTimelineRow<T> = {
  question: T;
  /** 論点の位置（質問のページの #topic-N に使う） */
  topicIndex: number;
  title: string;
  followups: QuestionFollowup[];
};

export type ThemeTimelineGroup<T> = {
  session: ThemeTimelineSession;
  rows: ThemeTimelineRow<T>[];
};

type QuestionForTimeline = Pick<
  GeneralQuestion,
  | "id"
  | "council_session_id"
  | "topics"
  | "session_day"
  | "question_order"
  | "meeting_date"
>;

/**
 * テーマのページの年表を組み立てる。
 * 定例会の古い順 → 登壇順 → 質問の中の論点の順に並べる。
 * 渡された一般質問・定例会に無いもの、付け先の写しが今の論点と合わない結び付けは外す。
 */
export function buildThemeTimeline<T extends QuestionForTimeline>(
  questions: readonly T[],
  sessions: readonly ThemeTimelineSession[],
  links: readonly QuestionTopicThemeLink[],
  followups: readonly QuestionFollowup[]
): ThemeTimelineGroup<T>[] {
  const questionById = new Map(questions.map((q) => [q.id, q]));
  const followupsByQuestion = new Map<string, QuestionFollowup[]>();
  for (const f of followups) {
    const list = followupsByQuestion.get(f.general_question_id) ?? [];
    list.push(f);
    followupsByQuestion.set(f.general_question_id, list);
  }

  const rowsBySession = new Map<string, ThemeTimelineRow<T>[]>();
  const seen = new Set<string>();
  for (const link of links) {
    const question = questionById.get(link.general_question_id);
    if (!question) continue;
    if (!isTopicSnapshotCurrent(question.topics, link)) continue;
    const key = `${question.id}:${link.topic_index}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const grouped = groupFollowupsByTopic(
      question.topics,
      followupsByQuestion.get(question.id) ?? []
    );
    const rows = rowsBySession.get(question.council_session_id) ?? [];
    rows.push({
      question,
      topicIndex: link.topic_index,
      title: question.topics[link.topic_index].title,
      followups: grouped[link.topic_index] ?? [],
    });
    rowsBySession.set(question.council_session_id, rows);
  }

  return [...sessions]
    .sort((a, b) =>
      a.start_date === b.start_date ? 0 : a.start_date < b.start_date ? -1 : 1
    )
    .flatMap((session) => {
      const rows = rowsBySession.get(session.id);
      if (!rows?.length) return [];
      rows.sort(
        (a, b) =>
          compareBySpeakingOrder(a.question, b.question) ||
          a.topicIndex - b.topicIndex
      );
      return [{ session, rows }];
    });
}
