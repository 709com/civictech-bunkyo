"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { publishThemeLinksOfQuestion } from "../../server/actions/update-theme-link";

type PublishThemeLinksButtonProps = {
  questionId: string;
  draftCount: number;
};

/** この一般質問の、下書きの結び付けをまとめて公開する */
export function PublishThemeLinksButton({
  questionId,
  draftCount,
}: PublishThemeLinksButtonProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClick = async () => {
    setIsSubmitting(true);
    try {
      const result = await publishThemeLinksOfQuestion({
        general_question_id: questionId,
      });
      if ("error" in result && result.error) {
        toast.error(result.error);
      } else if ("published" in result) {
        const published = result.published ?? 0;
        const skipped = result.skipped ?? 0;
        toast.success(
          skipped > 0
            ? `${published}件を公開しました（見出しが変わっている${skipped}件は残しました）`
            : `${published}件を公開しました`
        );
        router.refresh();
      }
    } catch (error) {
      console.error("Publish theme links error:", error);
      toast.error("操作に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Button
      size="sm"
      disabled={isSubmitting || draftCount === 0}
      onClick={handleClick}
    >
      下書きの結び付けをまとめて公開（{draftCount}件）
    </Button>
  );
}
