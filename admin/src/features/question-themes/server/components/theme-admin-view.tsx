import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ThemeForm } from "../../client/components/theme-form";
import { ThemeItem } from "../../client/components/theme-item";
import type { ThemeAdminData } from "../loaders/load-theme-admin";
import { ThemeGuideNotice } from "./theme-guide-notice";

const selectClassName =
  "h-9 w-full rounded-md border border-input bg-white px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

type ThemeAdminViewProps = {
  data: ThemeAdminData;
};

/** テーマの一覧（足す・直す・公開する）と、テーマを付ける一般質問を選ぶ一覧 */
export function ThemeAdminView({ data }: ThemeAdminViewProps) {
  return (
    <div className="container mx-auto py-8">
      <h1 className="mb-6 text-2xl font-bold">テーマ別の歩み</h1>
      <ThemeGuideNotice />

      <section className="mb-8 rounded-lg border bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">テーマの一覧</h2>
        {data.themes.length === 0 ? (
          <p className="mb-4 text-sm text-gray-600">テーマはまだありません。</p>
        ) : (
          <div className="mb-4 divide-y">
            {data.themes.map((theme) => (
              <ThemeItem key={theme.id} theme={theme} />
            ))}
          </div>
        )}
        <h3 className="mb-2 text-sm font-semibold">テーマを足す</h3>
        <ThemeForm />
      </section>

      <section className="rounded-lg border bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">論点にテーマを付ける</h2>
        {data.sessions.length === 0 ? (
          <p className="text-sm text-gray-600">
            一般質問のデータがまだありません。
          </p>
        ) : (
          <>
            <form
              method="get"
              action="/question-themes"
              className="mb-4 flex items-end gap-3"
            >
              <div className="flex-1 space-y-1">
                <Label htmlFor="theme-session">定例会</Label>
                <select
                  id="theme-session"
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
            <p className="mb-2 text-xs text-gray-500">
              並びは登壇順です。右の数は作業の進み具合を見るための内部用で、公開側には出ません。
            </p>
            <ol className="divide-y">
              {data.questions.map((q) => (
                <li key={q.id}>
                  <Link
                    href={`/question-themes/${q.id}`}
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
                      論点 {q.topics.length}　うちテーマあり{" "}
                      {q.taggedTopicCount}　下書き {q.draftLinkCount}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </>
        )}
      </section>
    </div>
  );
}
