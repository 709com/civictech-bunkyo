"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createFollowup } from "../../server/actions/create-followup";
import type { FollowupFormValues } from "../../shared/types";
import { FollowupFields } from "./followup-fields";

type FollowupCreateFormProps = {
  questionId: string;
  topicIndex: number;
  /** 今日の日付（日本時間）。「確かめた日」の最初の値にする */
  today: string;
};

/** 論点に「その後」の記録を足す（下書きとして保存される） */
export function FollowupCreateForm({
  questionId,
  topicIndex,
  today,
}: FollowupCreateFormProps) {
  const router = useRouter();
  const emptyValues: FollowupFormValues = {
    status: "",
    occurred_on: "",
    evidence_title: "",
    evidence_url: "",
    checked_on: today,
  };
  const [isOpen, setIsOpen] = useState(false);
  const [values, setValues] = useState(emptyValues);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) {
    return (
      <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
        記録を足す
      </Button>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const result = await createFollowup({
        general_question_id: questionId,
        topic_index: topicIndex,
        ...values,
      });
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("下書きとして保存しました");
        setValues(emptyValues);
        setIsOpen(false);
        router.refresh();
      }
    } catch (error) {
      console.error("Create followup error:", error);
      toast.error("記録の作成に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-md border bg-gray-50 p-4"
    >
      <FollowupFields
        values={values}
        onChange={setValues}
        disabled={isSubmitting}
      />
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsOpen(false)}
          disabled={isSubmitting}
        >
          やめる
        </Button>
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting ? "保存中..." : "下書きとして保存"}
        </Button>
      </div>
    </form>
  );
}
