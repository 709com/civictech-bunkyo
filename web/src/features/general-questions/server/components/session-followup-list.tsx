import Link from "next/link";
import { TopicFollowups } from "../../client/components/topic-followups";
import type { GeneralQuestion, QuestionFollowup } from "../../shared/types";
import {
  buildSessionFollowupDays,
  type FollowupFilter,
  UNTITLED_TOPIC_LABEL,
} from "../../shared/utils/followups";
import { formatMeetingDate } from "../../shared/utils/speaking-order";

interface SessionFollowupListProps {
  questions: GeneralQuestion[];
  followups: QuestionFollowup[];
  filter: FollowupFilter;
}

/**
 * 定例会の「その後の記録」の一覧。
 * 並びは一般質問の一覧と同じ登壇順（日付順 → その日の登壇順 → 質問の中の論点の順）。
 * 議員ごとの件数・割合・順位は出さない。
 */
export function SessionFollowupList({
  questions,
  followups,
  filter,
}: SessionFollowupListProps) {
  if (questions.length === 0) {
    return (
      <div className="text-center py-16 text-mirai-text-secondary">
        <p>現在、一般質問のデータを準備中です。</p>
        <p className="text-sm mt-2">しばらくお待ちください。</p>
      </div>
    );
  }

  const days = buildSessionFollowupDays(questions, followups, filter);

  if (days.length === 0) {
    return (
      <p className="py-16 text-center text-mirai-text-secondary">
        この条件に当てはまる記録は、この定例会にはありません。
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {days.map((day) => (
        <section
          key={`${day.sessionDay}-${day.meetingDate ?? ""}`}
          aria-label={`第${day.sessionDay}日`}
        >
          <h2 className="mb-3 text-base font-bold text-mirai-text">
            第{day.sessionDay}日
            {day.meetingDate && (
              <span className="ml-2 text-sm font-normal text-mirai-text-secondary">
                {formatMeetingDate(day.meetingDate)}
              </span>
            )}
          </h2>
          <ol className="flex flex-col gap-4">
            {day.questions.map(({ question, topics }) => (
              <li
                key={question.id}
                className="rounded-lg border border-border bg-card px-5 py-4"
              >
                <p className="font-bold text-mirai-text">
                  <Link
                    href={`/questions/${question.id}`}
                    className="hover:underline"
                  >
                    {question.questioner_name} 議員
                  </Link>
                </p>
                <p className="text-xs text-mirai-text-secondary">
                  {question.questioner_party && (
                    <span>{question.questioner_party}　｜　</span>
                  )}
                  {question.question_order}番目
                </p>
                <ul className="mt-3 flex flex-col gap-4">
                  {topics.map((topic) => (
                    <li key={topic.topicIndex} className="flex flex-col gap-2">
                      <Link
                        href={`/questions/${question.id}#topic-${topic.topicIndex}`}
                        className="text-sm font-medium text-mirai-text hover:underline"
                      >
                        {topic.title.trim() || UNTITLED_TOPIC_LABEL}
                      </Link>
                      <TopicFollowups followups={topic.followups} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
