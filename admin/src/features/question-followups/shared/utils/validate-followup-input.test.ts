import { describe, expect, it } from "vitest";
import type { FollowupFormValues } from "../types";
import {
  isValidDateString,
  isValidEvidenceUrl,
  validateFollowupInput,
} from "./validate-followup-input";

const TODAY = "2026-12-10";

function makeInput(
  overrides: Partial<FollowupFormValues> = {}
): FollowupFormValues {
  return {
    status: "budgeted",
    occurred_on: "2026-02-01",
    evidence_title: " 見本の資料 ",
    evidence_url: " https://example.com/doc.pdf ",
    checked_on: "2026-12-10",
    ...overrides,
  };
}

describe("isValidDateString", () => {
  it("暦にある日だけを認める", () => {
    expect(isValidDateString("2026-02-28")).toBe(true);
    expect(isValidDateString("2026-02-30")).toBe(false);
    expect(isValidDateString("2026/02/28")).toBe(false);
    expect(isValidDateString("")).toBe(false);
  });
});

describe("isValidEvidenceUrl", () => {
  it("http・https で空白の無いものだけを認める", () => {
    expect(isValidEvidenceUrl("https://example.com/a")).toBe(true);
    expect(isValidEvidenceUrl("http://example.com/a")).toBe(true);
    expect(isValidEvidenceUrl("javascript:alert(1)")).toBe(false);
    expect(isValidEvidenceUrl("https://example.com/a b")).toBe(false);
    expect(isValidEvidenceUrl("example.com")).toBe(false);
  });
});

describe("validateFollowupInput", () => {
  it("正しい入力は、前後の空白を取り除いて通す", () => {
    expect(validateFollowupInput(makeInput(), TODAY)).toEqual({
      ok: true,
      fields: {
        status: "budgeted",
        occurred_on: "2026-02-01",
        evidence_title: "見本の資料",
        evidence_url: "https://example.com/doc.pdf",
        checked_on: "2026-12-10",
      },
    });
  });

  it("起きた日は空でもよい（null で保存する）", () => {
    const result = validateFollowupInput(makeInput({ occurred_on: "" }), TODAY);
    expect(result.ok && result.fields.occurred_on).toBeNull();
  });

  it.each([
    [{ status: "achieved" }, "状態を選んでください"],
    [{ status: "" }, "状態を選んでください"],
    [{ evidence_title: "  " }, "根拠の資料の名前を入力してください"],
    [{ evidence_url: "" }, "根拠の資料のリンクを入力してください"],
    [
      { evidence_url: "javascript:alert(1)" },
      "根拠の資料のリンクは、http:// か https:// で始まる形で入力してください",
    ],
    [{ checked_on: "" }, "確かめた日を入力してください"],
    [{ checked_on: "2026-13-01" }, "確かめた日の形が正しくありません"],
    [
      { checked_on: "2026-12-11" },
      "確かめた日に、今日より先の日は入れられません",
    ],
    [{ occurred_on: "2026-02-30" }, "起きた日の形が正しくありません"],
    [
      { occurred_on: "2026-12-11", checked_on: "2026-12-10" },
      "起きた日に、確かめた日より先の日は入れられません",
    ],
  ])("正しくない入力 %o は「%s」", (overrides, error) => {
    expect(validateFollowupInput(makeInput(overrides), TODAY)).toEqual({
      ok: false,
      error,
    });
  });
});
