"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { setThemePublishStatus } from "../../server/actions/set-theme-publish-status";
import type { Theme } from "../../shared/types";
import { ThemeForm } from "./theme-form";

type ThemeItemProps = {
  theme: Theme;
};

/** テーマ1件（表示・直す・公開する／下書きに戻す）。消す操作は置かない */
export function ThemeItem({ theme }: ThemeItemProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isPublished = theme.publish_status === "published";

  const togglePublish = async () => {
    setIsSubmitting(true);
    try {
      const result = await setThemePublishStatus({
        id: theme.id,
        publish_status: isPublished ? "draft" : "published",
      });
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(isPublished ? "下書きに戻しました" : "公開しました");
        router.refresh();
      }
    } catch (error) {
      console.error("Set theme publish status error:", error);
      toast.error("操作に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isEditing) {
    return (
      <div className="rounded-md border bg-gray-50 p-4">
        <ThemeForm theme={theme} onDone={() => setIsEditing(false)} />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div className="min-w-0 text-sm">
        <p className="flex flex-wrap items-center gap-2">
          <Badge variant={isPublished ? "default" : "secondary"}>
            {isPublished ? "公開中" : "下書き"}
          </Badge>
          <span className="font-semibold">{theme.name}</span>
          <span className="text-gray-500">
            /themes/{theme.slug}　並び順 {theme.display_order}
          </span>
        </p>
        {theme.description && (
          <p className="mt-1 text-gray-600">{theme.description}</p>
        )}
      </div>
      <div className="flex shrink-0 gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={isSubmitting}
          onClick={() => setIsEditing(true)}
        >
          直す
        </Button>
        <Button
          variant={isPublished ? "outline" : "default"}
          size="sm"
          disabled={isSubmitting}
          onClick={togglePublish}
        >
          {isPublished ? "下書きに戻す" : "公開する"}
        </Button>
      </div>
    </div>
  );
}
