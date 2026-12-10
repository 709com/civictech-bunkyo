import type {
  FollowupStatus,
  GeneralQuestion,
  GeneralQuestionTopic,
  QuestionFollowup,
} from "../types";
import { groupBySpeakingDay, type SpeakingDayGroup } from "./speaking-order";

/**
 * 一般質問の「その後」の記録（質問の追跡帳）の決まり。
 *
 * - 状態の言葉は、評価ではなく起きた事実だけを表す（「実現」「成果」などは使わない）。
 * - 記録が無い論点は「未確認」（まだ調べていない）。
 * - 並びは登壇順のまま。議員ごとの件数・割合・順位は出さない。
 */

export const FOLLOWUP_STATUSES = [
  "answer_only",
  "in_plan",
  "budgeted",
  "started",
] as const satisfies readonly FollowupStatus[];

export const FOLLOWUP_STATUS_LABELS: Record<FollowupStatus, string> = {
  answer_only: "答弁のみ",
  in_plan: "計画・方針に記載",
  budgeted: "予算に計上",
  started: "事業開始",
};

/** 状態の言葉の意味（一覧のページと、作り方のページに出す） */
export const FOLLOWUP_STATUS_DESCRIPTIONS: Record<FollowupStatus, string> = {
  answer_only:
    "本会議で答弁があったことまでを確かめたもの。その後の動きは、確かめた日の時点で資料から確認できていません。",
  in_plan: "区の計画・方針などの文書に、関係する記載があるもの。",
  budgeted: "区の予算書・予算案の概要などに、関係する事業の記載があるもの。",
  started: "区のお知らせ・区報などで、関係する事業の開始が確かめられるもの。",
};

export const UNCONFIRMED_LABEL = "未確認";
export const UNCONFIRMED_DESCRIPTION =
  "まだ調べていないもの。動きが無いという意味ではありません。";

/** 見出しの無い論点（原文に見出しにあたる言い回しが無いもの）の表示 */
export const UNTITLED_TOPIC_LABEL = "（見出しなし）";

export function isFollowupStatus(value: unknown): value is FollowupStatus {
  return (
    typeof value === "string" &&
    (FOLLOWUP_STATUSES as readonly string[]).includes(value)
  );
}

/** 状態の言葉。決まりに無い値は null（画面には出さない） */
export function getFollowupStatusLabel(status: string): string | null {
  return isFollowupStatus(status) ? FOLLOWUP_STATUS_LABELS[status] : null;
}

/** 根拠のリンクとして出してよいか（http / https だけ） */
export function isSafeEvidenceUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/** 記録の並び：起きた日の古い順 → 日付の無いものは後ろ → 確かめた日の古い順 */
function compareFollowups(a: QuestionFollowup, b: QuestionFollowup): number {
  if (a.occurred_on !== b.occurred_on) {
    if (!a.occurred_on) return 1;
    if (!b.occurred_on) return -1;
    return a.occurred_on < b.occurred_on ? -1 : 1;
  }
  if (a.checked_on !== b.checked_on) {
    return a.checked_on < b.checked_on ? -1 : 1;
  }
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/**
 * 記録を論点ごとにまとめる（キーは論点の位置）。
 *
 * 次の記録は出さない（付け先のずれ・決まりに無い値を外に出さないため）。
 * - 論点の位置が、今の論点の数の外にある
 * - 記録したときの見出しが、今の見出しと食い違う（見出しが作り直された）
 * - 状態が決まりに無い値／根拠のリンクが http・https でない
 */
export function groupFollowupsByTopic(
  topics: readonly Pick<GeneralQuestionTopic, "title">[],
  followups: readonly QuestionFollowup[]
): Record<number, QuestionFollowup[]> {
  const grouped: Record<number, QuestionFollowup[]> = {};
  for (const f of followups) {
    const topic = topics[f.topic_index];
    if (!topic) continue;
    if ((topic.title ?? "").trim() !== f.topic_title.trim()) continue;
    if (!isFollowupStatus(f.status)) continue;
    if (!isSafeEvidenceUrl(f.evidence_url)) continue;
    const list = grouped[f.topic_index] ?? [];
    list.push(f);
    grouped[f.topic_index] = list;
  }
  for (const list of Object.values(grouped)) {
    list.sort(compareFollowups);
  }
  return grouped;
}

/** 一覧の絞り込み。null は「すべて」 */
export type FollowupFilter = FollowupStatus | "unconfirmed" | null;

/** URL の ?status= を絞り込みに直す。決まりに無い値は「すべて」 */
export function parseFollowupFilter(
  value: string | string[] | undefined
): FollowupFilter {
  const v = Array.isArray(value) ? value[0] : value;
  if (v === "unconfirmed") return "unconfirmed";
  return isFollowupStatus(v) ? v : null;
}

export type FollowupTopicRow = {
  /** 論点の位置（質問のページの #topic-N に使う） */
  topicIndex: number;
  title: string;
  followups: QuestionFollowup[];
};

export type FollowupQuestionRow<T> = {
  question: T;
  topics: FollowupTopicRow[];
};

type QuestionForFollowups = Pick<
  GeneralQuestion,
  "id" | "topics" | "session_day" | "question_order" | "meeting_date"
>;

function matchesFilter(row: FollowupTopicRow, filter: FollowupFilter) {
  if (filter === null) return true;
  if (filter === "unconfirmed") return row.followups.length === 0;
  return row.followups.some((f) => f.status === filter);
}

/**
 * 定例会の「その後の記録」の一覧を組み立てる。
 * 並びは登壇順のまま（日ごと → その日の登壇順 → 質問の中の論点の順）。
 * 絞り込みに当てはまる論点が1つも無い質問・日は、一覧から外す。
 */
export function buildSessionFollowupDays<T extends QuestionForFollowups>(
  questions: readonly T[],
  followups: readonly QuestionFollowup[],
  filter: FollowupFilter
): SpeakingDayGroup<FollowupQuestionRow<T>>[] {
  const byQuestion = new Map<string, QuestionFollowup[]>();
  for (const f of followups) {
    const list = byQuestion.get(f.general_question_id) ?? [];
    list.push(f);
    byQuestion.set(f.general_question_id, list);
  }

  const days: SpeakingDayGroup<FollowupQuestionRow<T>>[] = [];
  for (const day of groupBySpeakingDay(questions)) {
    const rows: FollowupQuestionRow<T>[] = [];
    for (const question of day.questions) {
      const grouped = groupFollowupsByTopic(
        question.topics,
        byQuestion.get(question.id) ?? []
      );
      const topics = question.topics
        .map((topic, i) => ({
          topicIndex: i,
          title: topic.title,
          followups: grouped[i] ?? [],
        }))
        .filter((row) => matchesFilter(row, filter));
      if (topics.length > 0) rows.push({ question, topics });
    }
    if (rows.length > 0) {
      days.push({
        sessionDay: day.sessionDay,
        meetingDate: day.meetingDate,
        questions: rows,
      });
    }
  }
  return days;
}
