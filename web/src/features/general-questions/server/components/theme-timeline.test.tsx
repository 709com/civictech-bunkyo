// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { GeneralQuestion } from "../../shared/types";
import type { ThemeTimelineGroup } from "../../shared/utils/themes";
import { ThemeTimeline } from "./theme-timeline";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

function makeQuestion(id: string, name: string): GeneralQuestion {
  return {
    id,
    council_session_id: "s1",
    questioner_name: name,
    questioner_party: "見本の会",
    questioner_number: null,
    session_day: 1,
    question_order: 1,
    meeting_date: "2026-02-10",
    summary: null,
    topics: [],
    raw_text: null,
    source_url: null,
    publish_status: "published",
    created_at: "2026-04-01T00:00:00Z",
    updated_at: "2026-04-01T00:00:00Z",
  };
}

const groups: ThemeTimelineGroup<GeneralQuestion>[] = [
  {
    session: { id: "s1", name: "見本の定例会", start_date: "2026-02-01" },
    rows: [
      {
        question: makeQuestion("q1", "見本一郎"),
        topicIndex: 2,
        title: "見本の論点A",
        followups: [],
      },
      {
        question: makeQuestion("q2", "見本二郎"),
        topicIndex: 0,
        title: "",
        followups: [],
      },
    ],
  },
];

describe("ThemeTimeline", () => {
  it("定例会の見出しの下に、日付・議員名・論点を並べ、論点は質問のページへつなぐ", () => {
    render(<ThemeTimeline groups={groups} showFollowups={false} />);

    expect(
      screen.getByRole("heading", { name: "見本の定例会" })
    ).toBeInTheDocument();
    const firstRow = screen
      .getByRole("link", { name: "見本の論点A" })
      .closest("li");
    expect(firstRow).toHaveTextContent("2026年2月10日");
    expect(firstRow).toHaveTextContent("見本一郎 議員（見本の会）");
    expect(screen.getByRole("link", { name: "見本の論点A" })).toHaveAttribute(
      "href",
      "/questions/q1#topic-2"
    );
  });

  it("見出しの無い論点は「（見出しなし）」と出す", () => {
    render(<ThemeTimeline groups={groups} showFollowups={false} />);
    expect(
      screen.getByRole("link", { name: "（見出しなし）" })
    ).toHaveAttribute("href", "/questions/q2#topic-0");
  });

  it("「その後の記録」は、切り替えが true のときだけ出す（記録が無ければ未確認）", () => {
    const { rerender } = render(
      <ThemeTimeline groups={groups} showFollowups={false} />
    );
    expect(screen.queryByText("その後の記録")).not.toBeInTheDocument();

    rerender(<ThemeTimeline groups={groups} showFollowups />);
    expect(screen.getAllByText("未確認")).toHaveLength(2);
  });

  it("論点が1つも無ければ、その旨を出す", () => {
    render(<ThemeTimeline groups={[]} showFollowups />);
    expect(
      screen.getByText("このテーマには、まだ掲載している論点がありません。")
    ).toBeInTheDocument();
  });

  it("議員ごとの件数・割合は出さない", () => {
    const { container } = render(
      <ThemeTimeline groups={groups} showFollowups />
    );
    expect(container.textContent).not.toMatch(/\d+\s*件|\d+\s*[%％]/);
  });
});
