import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { FollowupQuestionListData } from "../loaders/load-followup-question-list";
import { FollowupGuideNotice } from "./followup-guide-notice";

const selectClassName =
  "h-9 w-full rounded-md border border-input bg-white px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

type FollowupQuestionListViewProps = {
  data: FollowupQuestionListData;
};

/** 「その後」の記録を入力する一般質問を選ぶ一覧（定例会ごと・登壇順） */
export function FollowupQuestionListView({
  data,
}: FollowupQuestionListViewProps) {
  return (
    <div className="container mx-auto py-8">
      <h1 className="mb-6 text-2xl font-bold">その後の記録（質問の追跡帳）</h1>
      <FollowupGuideNotice />

      {data.sessions.length === 0 ? (
        <p className="rounded-lg border bg-white p-6 text-sm text-gray-600">
          一般質問のデータがまだありません。
        </p>
      ) : (
        <>
          <form
            method="get"
            action="/question-followups"
            className="mb-6 flex items-end gap-3 rounded-lg border bg-white p-6"
          >
            <div className="flex-1 space-y-1">
              <Label htmlFor="followup-session">定例会</Label>
              <select
                id="followup-session"
                name="session"
                defaultValue={data.selectedSessionId ?? ""}
                className={selectClassName}
              >
                {data.sessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit">表示</Button>
          </form>

          <section className="rounded-lg border bg-white p-6">
            <p className="mb-4 text-xs text-gray-500">
              並びは登壇順です。右の数は作業の進み具合を見るための内部用で、公開側には出ません。
            </p>
            <ol className="divide-y">
              {data.questions.map((q) => (
                <li key={q.id}>
                  <Link
                    href={`/question-followups/${q.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-2 py-3 hover:bg-gray-50"
                  >
                    <span className="text-sm">
                      <span className="text-gray-500">
                        第{q.session_day}日・{q.question_order}番目　
                      </span>
                      <span className="font-semibold">{q.questioner_name}</span>
                      {q.publish_status !== "published" && (
                        <span className="ml-2 text-xs text-amber-700">
                          （質問そのものが下書き）
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-gray-600">
                      論点 {q.progress.topicCount}　うち公開中の記録あり{" "}
                      {q.progress.publishedTopicCount}　下書き{" "}
                      {q.progress.draftCount}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
    </div>
  );
}
