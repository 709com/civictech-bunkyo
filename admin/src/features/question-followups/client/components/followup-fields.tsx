"use client";

import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { FollowupFormValues } from "../../shared/types";
import {
  FOLLOWUP_STATUS_LABELS,
  FOLLOWUP_STATUSES,
} from "../../shared/utils/followup-status";

const selectClassName =
  "h-9 w-full rounded-md border border-input bg-white px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

type FollowupFieldsProps = {
  values: FollowupFormValues;
  onChange: (values: FollowupFormValues) => void;
  disabled: boolean;
};

/** 「その後」の記録の入力欄（新しく足すとき・直すときの両方で使う） */
export function FollowupFields({
  values,
  onChange,
  disabled,
}: FollowupFieldsProps) {
  const statusId = useId();
  const occurredOnId = useId();
  const evidenceTitleId = useId();
  const evidenceUrlId = useId();
  const checkedOnId = useId();

  const set = (patch: Partial<FollowupFormValues>) =>
    onChange({ ...values, ...patch });

  return (
    <div className="space-y-3">
      <div className="grid gap-3 md:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor={statusId}>状態（起きた事実）</Label>
          <select
            id={statusId}
            value={values.status}
            onChange={(e) => set({ status: e.target.value })}
            disabled={disabled}
            className={selectClassName}
          >
            <option value="">選んでください</option>
            {FOLLOWUP_STATUSES.map((status) => (
              <option key={status} value={status}>
                {FOLLOWUP_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor={occurredOnId}>起きた日（資料の日付・任意）</Label>
          <Input
            id={occurredOnId}
            type="date"
            value={values.occurred_on}
            onChange={(e) => set({ occurred_on: e.target.value })}
            disabled={disabled}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={checkedOnId}>確かめた日</Label>
          <Input
            id={checkedOnId}
            type="date"
            value={values.checked_on}
            onChange={(e) => set({ checked_on: e.target.value })}
            disabled={disabled}
          />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={evidenceTitleId}>根拠の資料の名前</Label>
          <Input
            id={evidenceTitleId}
            type="text"
            value={values.evidence_title}
            onChange={(e) => set({ evidence_title: e.target.value })}
            placeholder="例）令和○年度 予算案の概要 12ページ"
            disabled={disabled}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={evidenceUrlId}>根拠の資料のリンク</Label>
          <Input
            id={evidenceUrlId}
            type="url"
            value={values.evidence_url}
            onChange={(e) => set({ evidence_url: e.target.value })}
            placeholder="https://"
            disabled={disabled}
          />
        </div>
      </div>
    </div>
  );
}
