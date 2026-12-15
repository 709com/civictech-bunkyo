// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { GeneralQuestion, QuestionFollowup } from "../../shared/types";
import { SessionFollowupList } from "./session-followup-list";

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

function makeQuestion(
  id: string,
  name: string,
  question_order: number,
  topicTitles: string[]
): GeneralQuestion {
  return {
    id,
    council_session_id: "s1",
    questioner_name: name,
    questioner_party: null,
    questioner_number: null,
    session_day: 1,
    question_order,
    meeting_date: "2026-02-10",
    summary: null,
    topics: topicTitles.map((title) => ({
      title,
      question_summary: "",
      answer_summary: "",
      answerer_role: "",
      answerer_name: "",
    })),
    raw_text: null,
    source_url: null,
    publish_status: "published",
    created_at: "2026-04-01T00:00:00Z",
    updated_at: "2026-04-01T00:00:00Z",
  };
}

const questions = [
  makeQuestion("q2", "見本二郎", 2, ["見本の論点C"]),
  makeQuestion("q1", "見本一郎", 1, ["見本の論点A", "見本の論点B"]),
];

const followups: QuestionFollowup[] = [
  {
    id: "f1",
    general_question_id: "q1",
    topic_index: 0,
    topic_title: "見本の論点A",
    status: "budgeted",
    occurred_on: "2026-02-05",
    evidence_title: "見本の資料",
    evidence_url: "https://example.com/budget.pdf",
    checked_on: "2026-12-10",
  },
];

describe("SessionFollowupList", () => {
  it("登壇順のまま並べ、記録のある論点には状態・根拠のリンク・確かめた日を出す", () => {
    render(
      <SessionFollowupList
        questions={questions}
        followups={followups}
        filter={null}
      />
    );

    const items = screen
      .getAllByRole("listitem")
      .filter((li) => within(li).queryByText(/議員$/));
    expect(items[0]).toHaveTextContent("見本一郎 議員");
    expect(items[1]).toHaveTextContent("見本二郎 議員");

    expect(screen.getByText("予算に計上")).toBeInTheDocument();
    expect(screen.getByText("2026年2月5日")).toBeInTheDocument();
    const evidence = screen.getByRole("link", { name: /見本の資料/ });
    expect(evidence).toHaveAttribute("href", "https://example.com/budget.pdf");
    expect(evidence).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByText("（2026年12月10日 確認）")).toBeInTheDocument();
  });

  it("記録の無い論点は「未確認」と出す", () => {
    render(
      <SessionFollowupList
        questions={questions}
        followups={followups}
        filter={null}
      />
    );
    expect(screen.getAllByText("未確認")).toHaveLength(2);
  });

  it("論点の見出しは、質問のページのその論点へのリンクになる", () => {
    render(
      <SessionFollowupList
        questions={questions}
        followups={followups}
        filter={null}
      />
    );
    expect(screen.getByRole("link", { name: "見本の論点B" })).toHaveAttribute(
      "href",
      "/questions/q1#topic-1"
    );
  });

  it("見出しが食い違う記録は出さない（未確認の扱いになる）", () => {
    render(
      <SessionFollowupList
        questions={questions}
        followups={[{ ...followups[0], topic_title: "作り直す前の見出し" }]}
        filter={null}
      />
    );
    expect(screen.queryByText("予算に計上")).not.toBeInTheDocument();
    expect(screen.getAllByText("未確認")).toHaveLength(3);
  });

  it("絞り込みに当てはまるものが無ければ、その旨を出す", () => {
    render(
      <SessionFollowupList
        questions={questions}
        followups={followups}
        filter="started"
      />
    );
    expect(
      screen.getByText("この条件に当てはまる記録は、この定例会にはありません。")
    ).toBeInTheDocument();
  });

  it("議員ごとの件数・割合は出さない", () => {
    const { container } = render(
      <SessionFollowupList
        questions={questions}
        followups={followups}
        filter={null}
      />
    );
    expect(container.textContent).not.toMatch(/\d+\s*件|\d+\s*[%％]/);
  });
});
