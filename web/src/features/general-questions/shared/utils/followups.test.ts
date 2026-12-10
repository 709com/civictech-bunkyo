import { describe, expect, it } from "vitest";
import type { QuestionFollowup } from "../types";
import {
  buildSessionFollowupDays,
  getFollowupStatusLabel,
  groupFollowupsByTopic,
  isSafeEvidenceUrl,
  parseFollowupFilter,
} from "./followups";

function makeFollowup(
  overrides: Partial<QuestionFollowup> = {}
): QuestionFollowup {
  return {
    id: "f1",
    general_question_id: "q1",
    topic_index: 0,
    topic_title: "見本の論点A",
    status: "budgeted",
    occurred_on: "2026-02-01",
    evidence_title: "見本の資料",
    evidence_url: "https://example.com/doc.pdf",
    checked_on: "2026-12-10",
    ...overrides,
  };
}

const topics = [{ title: "見本の論点A" }, { title: "見本の論点B" }];

describe("getFollowupStatusLabel", () => {
  it("決まった4つの状態を言葉に直す", () => {
    expect(getFollowupStatusLabel("answer_only")).toBe("答弁のみ");
    expect(getFollowupStatusLabel("in_plan")).toBe("計画・方針に記載");
    expect(getFollowupStatusLabel("budgeted")).toBe("予算に計上");
    expect(getFollowupStatusLabel("started")).toBe("事業開始");
  });

  it("決まりに無い値は null", () => {
    expect(getFollowupStatusLabel("achieved")).toBeNull();
    expect(getFollowupStatusLabel("")).toBeNull();
  });
});

describe("isSafeEvidenceUrl", () => {
  it("http・https だけを認める", () => {
    expect(isSafeEvidenceUrl("https://example.com/a")).toBe(true);
    expect(isSafeEvidenceUrl("http://example.com/a")).toBe(true);
    expect(isSafeEvidenceUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeEvidenceUrl("example.com")).toBe(false);
    expect(isSafeEvidenceUrl("")).toBe(false);
  });
});

describe("groupFollowupsByTopic", () => {
  it("論点の位置ごとにまとめ、起きた日の古い順に並べる（日付なしは後ろ）", () => {
    const grouped = groupFollowupsByTopic(topics, [
      makeFollowup({ id: "c", occurred_on: null }),
      makeFollowup({ id: "b", occurred_on: "2026-04-01", status: "started" }),
      makeFollowup({ id: "a", occurred_on: "2026-02-01" }),
      makeFollowup({ id: "d", topic_index: 1, topic_title: "見本の論点B" }),
    ]);
    expect(grouped[0].map((f) => f.id)).toEqual(["a", "b", "c"]);
    expect(grouped[1].map((f) => f.id)).toEqual(["d"]);
  });

  it("見出しが今の見出しと食い違う記録は出さない", () => {
    const grouped = groupFollowupsByTopic(topics, [
      makeFollowup({ topic_title: "作り直す前の見出し" }),
    ]);
    expect(grouped).toEqual({});
  });

  it("論点の数の外にある記録・決まりに無い状態・安全でないリンクは出さない", () => {
    const grouped = groupFollowupsByTopic(topics, [
      makeFollowup({ id: "x1", topic_index: 5 }),
      makeFollowup({ id: "x2", status: "achieved" }),
      makeFollowup({ id: "x3", evidence_url: "javascript:alert(1)" }),
    ]);
    expect(grouped).toEqual({});
  });

  it("見出しの無い論点にも付けられる", () => {
    const grouped = groupFollowupsByTopic(
      [{ title: "" }],
      [makeFollowup({ topic_title: "" })]
    );
    expect(grouped[0]).toHaveLength(1);
  });
});

describe("parseFollowupFilter", () => {
  it("決まった値だけを受け取り、それ以外は「すべて」", () => {
    expect(parseFollowupFilter("budgeted")).toBe("budgeted");
    expect(parseFollowupFilter("unconfirmed")).toBe("unconfirmed");
    expect(parseFollowupFilter(["started", "budgeted"])).toBe("started");
    expect(parseFollowupFilter("achieved")).toBeNull();
    expect(parseFollowupFilter(undefined)).toBeNull();
  });
});

describe("buildSessionFollowupDays", () => {
  const questions = [
    {
      id: "q2",
      topics: [{ title: "見本の論点C" }] as never,
      session_day: 1,
      question_order: 2,
      meeting_date: "2026-02-10",
    },
    {
      id: "q1",
      topics: topics as never,
      session_day: 1,
      question_order: 1,
      meeting_date: "2026-02-10",
    },
  ];
  const followups = [makeFollowup()];

  it("絞り込みなし：登壇順のまま、記録の無い論点も並べる", () => {
    const days = buildSessionFollowupDays(questions, followups, null);
    expect(days).toHaveLength(1);
    expect(days[0].questions.map((r) => r.question.id)).toEqual(["q1", "q2"]);
    expect(days[0].questions[0].topics.map((t) => t.followups.length)).toEqual([
      1, 0,
    ]);
  });

  it("状態で絞り込む：その状態の記録がある論点だけを残す", () => {
    const days = buildSessionFollowupDays(questions, followups, "budgeted");
    expect(days[0].questions).toHaveLength(1);
    expect(days[0].questions[0].topics.map((t) => t.topicIndex)).toEqual([0]);
  });

  it("「未確認」で絞り込む：記録の無い論点だけを残す", () => {
    const days = buildSessionFollowupDays(questions, followups, "unconfirmed");
    expect(
      days[0].questions.map((r) => [
        r.question.id,
        r.topics.map((t) => t.topicIndex),
      ])
    ).toEqual([
      ["q1", [1]],
      ["q2", [0]],
    ]);
  });

  it("当てはまるものが無ければ空", () => {
    expect(buildSessionFollowupDays(questions, followups, "started")).toEqual(
      []
    );
  });
});
