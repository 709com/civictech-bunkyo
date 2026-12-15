import { describe, expect, it } from "vitest";
import type { ThemeFormValues } from "../types";
import { canAssignTheme, validateThemeInput } from "./validate-theme-input";

function makeInput(overrides: Partial<ThemeFormValues> = {}): ThemeFormValues {
  return {
    name: " 見本のテーマ ",
    slug: " mihon-theme ",
    description: "",
    display_order: "",
    ...overrides,
  };
}

describe("validateThemeInput", () => {
  it("正しい入力は、前後の空白を取り除いて通す（説明は null、並び順は 0）", () => {
    expect(validateThemeInput(makeInput())).toEqual({
      ok: true,
      fields: {
        name: "見本のテーマ",
        slug: "mihon-theme",
        description: null,
        display_order: 0,
      },
    });
  });

  it("説明と並び順を受け取る", () => {
    const result = validateThemeInput(
      makeInput({ description: " 見本の説明 ", display_order: "20" })
    );
    expect(result.ok && result.fields).toMatchObject({
      description: "見本の説明",
      display_order: 20,
    });
  });

  it.each([
    [{ name: "  " }, "テーマの名前を入力してください"],
    [{ name: "あ".repeat(31) }, "テーマの名前は30字までにしてください"],
    [{ slug: "" }, "URL用の名前を入力してください"],
    [{ description: "あ".repeat(201) }, "説明は200字までにしてください"],
    [{ display_order: "-1" }, "並び順は、0以上の整数で入力してください"],
    [{ display_order: "1.5" }, "並び順は、0以上の整数で入力してください"],
  ])("正しくない入力 %o は「%s」", (overrides, error) => {
    expect(validateThemeInput(makeInput(overrides))).toEqual({
      ok: false,
      error,
    });
  });

  it.each([
    "Kosodate",
    "子育て",
    "a--b",
    "-a",
    "a-",
    "a b",
  ])("URL用の名前 %s は認めない", (slug) => {
    expect(validateThemeInput(makeInput({ slug })).ok).toBe(false);
  });
});

describe("canAssignTheme", () => {
  const existing = [
    { topic_index: 0, theme_id: "t1" },
    { topic_index: 0, theme_id: "t2" },
    { topic_index: 1, theme_id: "t1" },
  ];

  it("まだ2つに達していない論点には付けられる", () => {
    expect(canAssignTheme(existing, 1, "t2")).toEqual({ ok: true });
    expect(canAssignTheme(existing, 2, "t1")).toEqual({ ok: true });
  });

  it("同じテーマは二重に付けられない", () => {
    expect(canAssignTheme(existing, 1, "t1")).toEqual({
      ok: false,
      error: "このテーマは、すでにこの論点に付いています",
    });
  });

  it("3つ目は付けられない", () => {
    expect(canAssignTheme(existing, 0, "t3")).toEqual({
      ok: false,
      error: "1つの論点に付けられるテーマは2つまでです",
    });
  });
});
