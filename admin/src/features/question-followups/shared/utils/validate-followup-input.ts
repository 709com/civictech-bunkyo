import type { FollowupFields, FollowupFormValues } from "../types";
import { isFollowupStatus } from "./followup-status";

export type ValidateFollowupResult =
  | { ok: true; fields: FollowupFields }
  | { ok: false; error: string };

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/** YYYY-MM-DD の形で、暦に実際にある日か */
export function isValidDateString(value: string): boolean {
  const m = DATE_PATTERN.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === mo - 1 &&
    date.getUTCDate() === d
  );
}

/** 根拠のリンクとして認める形か（http / https で、空白を含まない） */
export function isValidEvidenceUrl(value: string): boolean {
  if (/\s/.test(value)) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * 「その後」の記録の入力を確かめる。
 * - 状態は決まった4つだけ
 * - 根拠の資料の名前とリンクは必須（根拠のない記録は作らせない）
 * - 確かめた日は必須で、今日より先の日は認めない
 * - 起きた日は任意。入れるなら、確かめた日より先の日は認めない
 * @param today 今日の日付（YYYY-MM-DD）
 */
export function validateFollowupInput(
  input: FollowupFormValues,
  today: string
): ValidateFollowupResult {
  if (!isFollowupStatus(input.status)) {
    return { ok: false, error: "状態を選んでください" };
  }

  const evidenceTitle = input.evidence_title.trim();
  if (!evidenceTitle) {
    return { ok: false, error: "根拠の資料の名前を入力してください" };
  }

  const evidenceUrl = input.evidence_url.trim();
  if (!evidenceUrl) {
    return { ok: false, error: "根拠の資料のリンクを入力してください" };
  }
  if (!isValidEvidenceUrl(evidenceUrl)) {
    return {
      ok: false,
      error:
        "根拠の資料のリンクは、http:// か https:// で始まる形で入力してください",
    };
  }

  const checkedOn = input.checked_on.trim();
  if (!checkedOn) {
    return { ok: false, error: "確かめた日を入力してください" };
  }
  if (!isValidDateString(checkedOn)) {
    return { ok: false, error: "確かめた日の形が正しくありません" };
  }
  if (checkedOn > today) {
    return { ok: false, error: "確かめた日に、今日より先の日は入れられません" };
  }

  const occurredOn = input.occurred_on.trim();
  if (occurredOn) {
    if (!isValidDateString(occurredOn)) {
      return { ok: false, error: "起きた日の形が正しくありません" };
    }
    if (occurredOn > checkedOn) {
      return {
        ok: false,
        error: "起きた日に、確かめた日より先の日は入れられません",
      };
    }
  }

  return {
    ok: true,
    fields: {
      status: input.status,
      occurred_on: occurredOn || null,
      evidence_title: evidenceTitle,
      evidence_url: evidenceUrl,
      checked_on: checkedOn,
    },
  };
}
