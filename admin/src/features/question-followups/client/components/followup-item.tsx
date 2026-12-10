"use client";

import { TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { relinkFollowup } from "../../server/actions/relink-followup";
import { setFollowupPublishStatus } from "../../server/actions/set-followup-publish-status";
import { updateFollowup } from "../../server/actions/update-followup";
import type { Followup, FollowupFormValues } from "../../shared/types";
import { getFollowupStatusLabel } from "../../shared/utils/followup-status";
import { FollowupFields } from "./followup-fields";

type FollowupItemProps = {
  followup: Followup;
  /** 見出しの写しが、今の論点の見出しと合っているか */
  isLinked: boolean;
};

/** 「その後」の記録1件（表示・直す・公開する／下書きに戻す・付け直す）。消す操作は置かない */
export function FollowupItem({ followup, isLinked }: FollowupItemProps) {
  const router = useRouter();
  const initialValues: FollowupFormValues = {
    status: followup.status,
    occurred_on: followup.occurred_on ?? "",
    evidence_title: followup.evidence_title,
    evidence_url: followup.evidence_url,
    checked_on: followup.checked_on,
  };
  const [isEditing, setIsEditing] = useState(false);
  const [values, setValues] = useState(initialValues);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isPublished = followup.publish_status === "published";

  const run = async (
    action: () => Promise<{ error?: string }>,
    successMessage: string
  ) => {
    setIsSubmitting(true);
    try {
      const result = await action();
      if (result.error) {
        toast.error(result.error);
        return false;
      }
      toast.success(successMessage);
      router.refresh();
      return true;
    } catch (error) {
      console.error("Followup action error:", error);
      toast.error("操作に失敗しました");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSave = async () => {
    const ok = await run(
      () => updateFollowup({ id: followup.id, ...values }),
      "記録を直しました"
    );
    if (ok) setIsEditing(false);
  };

  return (
    <div className="rounded-md border bg-white p-4">
      {!isLinked && (
        <div
          role="note"
          className="mb-3 flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900"
        >
          <TriangleAlert
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <div>
            <p>
              論点の見出しが、記録したときから変わっています（記録したとき：「
              {followup.topic_title || "見出しなし"}
              」）。この記録は公開側に出ません。
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              disabled={isSubmitting}
              onClick={() =>
                run(
                  () => relinkFollowup({ id: followup.id }),
                  "今の見出しに付け直しました（下書きに戻しました）"
                )
              }
            >
              同じ論点だと確かめたので、今の見出しに付け直す
            </Button>
          </div>
        </div>
      )}

      {isEditing ? (
        <div className="space-y-3">
          <FollowupFields
            values={values}
            onChange={setValues}
            disabled={isSubmitting}
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={isSubmitting}
              onClick={() => {
                setValues(initialValues);
                setIsEditing(false);
              }}
            >
              やめる
            </Button>
            <Button size="sm" disabled={isSubmitting} onClick={handleSave}>
              {isSubmitting ? "保存中..." : "保存"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1 text-sm">
            <p className="flex flex-wrap items-center gap-2">
              <Badge variant={isPublished ? "default" : "secondary"}>
                {isPublished ? "公開中" : "下書き"}
              </Badge>
              <span className="font-semibold">
                {getFollowupStatusLabel(followup.status)}
              </span>
              <span className="text-gray-500">
                起きた日：{followup.occurred_on ?? "（空欄）"}
              </span>
            </p>
            <p className="break-all">
              根拠の資料：
              <a
                href={followup.evidence_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline"
              >
                {followup.evidence_title}
              </a>
            </p>
            <p className="text-gray-500">確かめた日：{followup.checked_on}</p>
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
            {isPublished ? (
              <Button
                variant="outline"
                size="sm"
                disabled={isSubmitting}
                onClick={() =>
                  run(
                    () =>
                      setFollowupPublishStatus({
                        id: followup.id,
                        publish_status: "draft",
                      }),
                    "下書きに戻しました"
                  )
                }
              >
                下書きに戻す
              </Button>
            ) : (
              <Button
                size="sm"
                disabled={isSubmitting || !isLinked}
                onClick={() =>
                  run(
                    () =>
                      setFollowupPublishStatus({
                        id: followup.id,
                        publish_status: "published",
                      }),
                    "公開しました"
                  )
                }
              >
                公開する
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
