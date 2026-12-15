import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { isFollowupLinked } from "@/features/question-followups/shared/utils/followup-progress";
import { PublishThemeLinksButton } from "../../client/components/publish-theme-links-button";
import { TopicThemeEditor } from "../../client/components/topic-theme-editor";
import type { ThemeAssignData } from "../loaders/load-theme-admin";
import { ThemeGuideNotice } from "./theme-guide-notice";

type ThemeAssignViewProps = {
  data: ThemeAssignData;
};

/** 一般質問1件の、論点ごとにテーマを付ける画面 */
export function ThemeAssignView({ data }: ThemeAssignViewProps) {
  const { question, themes, links } = data;
  const withLinked = links.map((l) => ({
    ...l,
    isLinked: isFollowupLinked(question.topics, l),
  }));
  // 論点の数が減って、付け先の位置が無くなった結び付け
  const orphans = withLinked.filter(
    (l) => l.topic_index >= question.topics.length
  );
  const draftCount = withLinked.filter(
    (l) => l.publish_status !== "published" && l.isLinked
  ).length;

  return (
    <div className="container mx-auto py-8">
      <Link
        href={`/question-themes?session=${question.council_session_id}`}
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
          "　｜　質問そのものが下書きです（結び付けを公開しても、公開側には出ません）"}
      </p>
      <ThemeGuideNotice />

      {themes.length === 0 && (
        <p className="mb-6 rounded-lg border bg-white p-6 text-sm text-gray-600">
          テーマがまだありません。先に一覧のページでテーマを足してください。
        </p>
      )}

      <div className="mb-6 flex justify-end">
        <PublishThemeLinksButton
          questionId={question.id}
          draftCount={draftCount}
        />
      </div>

      <div className="space-y-6">
        {question.topics.map((topic, i) => (
          <section
            // biome-ignore lint/suspicious/noArrayIndexKey: 論点は位置で決まる
            key={i}
            className="rounded-lg border bg-white p-6"
          >
            <h2 className="mb-3 text-base font-semibold">
              <span className="mr-2 text-gray-500">論点{i + 1}</span>
              {topic.title.trim() || "（見出しなし）"}
            </h2>
            <TopicThemeEditor
              questionId={question.id}
              topicIndex={i}
              themes={themes}
              links={withLinked.filter((l) => l.topic_index === i)}
            />
          </section>
        ))}

        {orphans.length > 0 && (
          <section className="rounded-lg border border-amber-300 bg-white p-6">
            <h2 className="mb-3 text-base font-semibold">
              付け先の論点が無くなった結び付け
            </h2>
            <p className="mb-3 text-sm text-gray-600">
              論点の数が変わったため、付け先が無くなっています。公開側には出ません。外すことができます。
            </p>
            <TopicThemeEditor
              questionId={question.id}
              topicIndex={-1}
              themes={[]}
              links={orphans}
            />
          </section>
        )}
      </div>
    </div>
  );
}
