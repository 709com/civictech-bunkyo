import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { FollowupCreateForm } from "../../client/components/followup-create-form";
import { FollowupItem } from "../../client/components/followup-item";
import {
  isFollowupLinked,
  todayInJapan,
} from "../../shared/utils/followup-progress";
import type { FollowupEditorData } from "../loaders/load-followup-editor";
import { FollowupGuideNotice } from "./followup-guide-notice";

type FollowupEditorViewProps = {
  data: FollowupEditorData;
};

/** 一般質問1件の、論点ごとの「その後」の記録の入力画面 */
export function FollowupEditorView({ data }: FollowupEditorViewProps) {
  const { question, followups } = data;
  const today = todayInJapan();
  // 論点の数が減って、付け先の位置が無くなった記録
  const orphans = followups.filter(
    (f) => f.topic_index >= question.topics.length
  );

  return (
    <div className="container mx-auto py-8">
      <Link
        href={`/question-followups?session=${question.council_session_id}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900"
      >
        <ChevronLeft className="h-4 w-4" />
        一覧に戻る
      </Link>
      <h1 className="mb-1 text-2xl font-bold">
        {question.questioner_name} 議員の一般質問
      </h1>
      <p className="mb-6 text-sm text-gray-600">
        {question.questioner_party && `${question.questioner_party}　｜　`}
        {question.meeting_date ?? ""}　第{question.session_day}日・
        {question.question_order}番目
        {question.publish_status !== "published" &&
          "　｜　質問そのものが下書きです（記録を公開しても、公開側には出ません）"}
      </p>
      <FollowupGuideNotice />

      {question.topics.length === 0 && (
        <p className="rounded-lg border bg-white p-6 text-sm text-gray-600">
          この一般質問には、論点がありません。
        </p>
      )}

      <div className="space-y-6">
        {question.topics.map((topic, i) => {
          const items = followups.filter((f) => f.topic_index === i);
          return (
            <section
              // biome-ignore lint/suspicious/noArrayIndexKey: 論点は位置で決まる
              key={i}
              className="rounded-lg border bg-white p-6"
            >
              <h2 className="mb-3 text-base font-semibold">
                <span className="mr-2 text-gray-500">論点{i + 1}</span>
                {topic.title.trim() || "（見出しなし）"}
              </h2>
              <div className="space-y-3">
                {items.length === 0 && (
                  <p className="text-sm text-gray-500">
                    記録はまだありません（公開側では「未確認」と出ます）。
                  </p>
                )}
                {items.map((f) => (
                  <FollowupItem
                    key={f.id}
                    followup={f}
                    isLinked={isFollowupLinked(question.topics, f)}
                  />
                ))}
                <FollowupCreateForm
                  questionId={question.id}
                  topicIndex={i}
                  today={today}
                />
              </div>
            </section>
          );
        })}

        {orphans.length > 0 && (
          <section className="rounded-lg border border-amber-300 bg-white p-6">
            <h2 className="mb-3 text-base font-semibold">
              付け先の論点が無くなった記録
            </h2>
            <p className="mb-3 text-sm text-gray-600">
              論点の数が変わったため、付け先が無くなっています。公開側には出ません。
            </p>
            <div className="space-y-3">
              {orphans.map((f) => (
                <FollowupItem key={f.id} followup={f} isLinked={false} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
