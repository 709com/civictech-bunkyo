import type { FollowupStatus } from "../types";

/** 公開側（web/src/features/general-questions/shared/utils/followups.ts）と同じ言葉にそろえること */
export const FOLLOWUP_STATUSES = [
  "answer_only",
  "in_plan",
  "budgeted",
  "started",
] as const satisfies readonly FollowupStatus[];

export const FOLLOWUP_STATUS_LABELS: Record<FollowupStatus, string> = {
  answer_only: "答弁のみ",
  in_plan: "計画・方針に記載",
  budgeted: "予算に計上",
  started: "事業開始",
};

export function isFollowupStatus(value: unknown): value is FollowupStatus {
  return (
    typeof value === "string" &&
    (FOLLOWUP_STATUSES as readonly string[]).includes(value)
  );
}

export function getFollowupStatusLabel(status: string): string {
  return isFollowupStatus(status) ? FOLLOWUP_STATUS_LABELS[status] : status;
}
