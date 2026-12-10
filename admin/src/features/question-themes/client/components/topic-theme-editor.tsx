"use client";

import { TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { assignTheme } from "../../server/actions/assign-theme";
import {
  relinkThemeLink,
  removeThemeLink,
  setThemeLinkPublishStatus,
} from "../../server/actions/update-theme-link";
import type { Theme, ThemeLink } from "../../shared/types";
import { MAX_THEMES_PER_TOPIC } from "../../shared/utils/validate-theme-input";

const selectClassName =
  "h-9 w-full rounded-md border border-input bg-white px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

type TopicThemeEditorProps = {
  questionId: string;
  topicIndex: number;
  themes: Theme[];
  /** この論点に付いている結び付け。isLinked は、見出しの写しが今の見出しと合っているか */
  links: (ThemeLink & { isLinked: boolean })[];
};

/** 論点1つに、テーマを付ける・外す・公開する／下書きに戻す */
export function TopicThemeEditor({
  questionId,
  topicIndex,
  themes,
  links,
}: TopicThemeEditorProps) {
  const router = useRouter();
  const selectId = useId();
  const [selected, setSelected] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const themeById = new Map(themes.map((t) => [t.id, t]));
  const assigned = new Set(links.map((l) => l.theme_id));
  const candidates = themes.filter((t) => !assigned.has(t.id));
  const isFull = links.length >= MAX_THEMES_PER_TOPIC;

  const run = async (
    action: () => Promise<{ error?: string }>,
    successMessage: string
  ) => {
    setIsSubmitting(true);
    try {
      const result = await action();
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(successMessage);
      router.refresh();
    } catch (error) {
      console.error("Theme link action error:", error);
      toast.error("操作に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      {links.length === 0 && (
        <p className="text-sm text-gray-500">テーマはまだ付いていません。</p>
      )}
      {links.map((link) => {
        const theme = themeById.get(link.theme_id);
        const isPublished = link.publish_status === "published";
        return (
          <div key={link.id} className="rounded-md border bg-white p-3">
            {!link.isLinked && (
              <div
                role="note"
                className="mb-2 flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900"
              >
                <TriangleAlert
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p>
                    論点の見出しが、付けたときから変わっています（付けたとき：「
                    {link.topic_title || "見出しなし"}
                    」）。この結び付けは公開側に出ません。
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    disabled={isSubmitting}
                    onClick={() =>
                      run(
                        () => relinkThemeLink({ id: link.id }),
                        "今の見出しに付け直しました（下書きに戻しました）"
                      )
                    }
                  >
                    同じ論点だと確かめたので、今の見出しに付け直す
                  </Button>
                </div>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex flex-wrap items-center gap-2 text-sm">
                <Badge variant={isPublished ? "default" : "secondary"}>
                  {isPublished ? "公開中" : "下書き"}
                </Badge>
                <span className="font-semibold">
                  {theme?.name ?? "（テーマが見つかりません）"}
                </span>
                {theme && theme.publish_status !== "published" && (
                  <span className="text-xs text-amber-700">
                    （テーマそのものが下書き）
                  </span>
                )}
              </p>
              <div className="flex gap-2">
                <Button
                  variant={isPublished ? "outline" : "default"}
                  size="sm"
                  disabled={isSubmitting || (!isPublished && !link.isLinked)}
                  onClick={() =>
                    run(
                      () =>
                        setThemeLinkPublishStatus({
                          id: link.id,
                          publish_status: isPublished ? "draft" : "published",
                        }),
                      isPublished ? "下書きに戻しました" : "公開しました"
                    )
                  }
                >
                  {isPublished ? "下書きに戻す" : "公開する"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isSubmitting}
                  onClick={() =>
                    run(
                      () => removeThemeLink({ id: link.id }),
                      "テーマを外しました"
                    )
                  }
                >
                  外す
                </Button>
              </div>
            </div>
          </div>
        );
      })}

      {isFull ? (
        <p className="text-xs text-gray-500">
          1つの論点に付けられるテーマは{MAX_THEMES_PER_TOPIC}つまでです。
        </p>
      ) : candidates.length === 0 ? (
        <p className="text-xs text-gray-500">付けられるテーマがありません。</p>
      ) : (
        <div className="flex items-end gap-2">
          <div className="flex-1 space-y-1">
            <Label htmlFor={selectId}>テーマを付ける</Label>
            <select
              id={selectId}
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              disabled={isSubmitting}
              className={selectClassName}
            >
              <option value="">選んでください</option>
              {candidates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                  {t.publish_status !== "published" ? "（下書き）" : ""}
                </option>
              ))}
            </select>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={isSubmitting || !selected}
            onClick={async () => {
              await run(
                () =>
                  assignTheme({
                    general_question_id: questionId,
                    topic_index: topicIndex,
                    theme_id: selected,
                  }),
                "下書きとして付けました"
              );
              setSelected("");
            }}
          >
            付ける
          </Button>
        </div>
      )}
    </div>
  );
}
