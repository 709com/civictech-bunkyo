import Link from "next/link";
import { TopicFollowups } from "../../client/components/topic-followups";
import type { GeneralQuestion } from "../../shared/types";
import { UNTITLED_TOPIC_LABEL } from "../../shared/utils/followups";
import { formatMeetingDate } from "../../shared/utils/speaking-order";
import type { ThemeTimelineGroup } from "../../shared/utils/themes";

interface ThemeTimelineProps {
  groups: ThemeTimelineGroup<GeneralQuestion>[];
  /** 「その後の記録」の欄を出すか（features.showQuestionFollowups） */
  showFollowups: boolean;
}

/**
 * テーマのページの年表。
 * 並びは「定例会の古い順 → 登壇順 → 質問の中の論点の順」で固定。
 * 議員ごとの件数・割合・順位は出さない。
 */
export function ThemeTimeline({ groups, showFollowups }: ThemeTimelineProps) {
  if (groups.length === 0) {
    return (
      <p className="py-16 text-center text-mirai-text-secondary">
        このテーマには、まだ掲載している論点がありません。
      </p>
    );
  }

  return (
    <ol className="flex flex-col gap-8 border-l-2 border-border pl-5">
      {groups.map(({ session, rows }) => (
        <li key={session.id}>
          <h2 className="mb-3 text-base font-bold text-mirai-text">
            {session.name}
          </h2>
          <ol className="flex flex-col gap-4">
            {rows.map(({ question, topicIndex, title, followups }) => (
              <li
                key={`${question.id}-${topicIndex}`}
                className="flex flex-col gap-2 rounded-lg border border-border bg-card px-5 py-4"
              >
                <p className="text-xs text-mirai-text-secondary">
                  {question.meeting_date && (
                    <span>{formatMeetingDate(question.meeting_date)}　</span>
                  )}
                  {question.questioner_name} 議員
                  {question.questioner_party && (
                    <span>（{question.questioner_party}）</span>
                  )}
                </p>
                <Link
                  href={`/questions/${question.id}#topic-${topicIndex}`}
                  className="text-sm font-bold text-mirai-text hover:underline"
                >
                  {title.trim() || UNTITLED_TOPIC_LABEL}
                </Link>
                {showFollowups && <TopicFollowups followups={followups} />}
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ol>
  );
}
