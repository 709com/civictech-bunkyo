import { describe, expect, it } from "vitest";
import type {
  QuestionFollowup,
  QuestionTheme,
  QuestionTopicThemeLink,
} from "../types";
import { buildThemeTimeline, groupThemesByTopic, sortThemes } from "./themes";

function topic(title: string) {
  return {
    title,
    question_summary: "",
    answer_summary: "",
    answerer_role: "",
    answerer_name: "",
  };
}

function makeTheme(
  id: string,
  name: string,
  display_order: number
): QuestionTheme {
  return { id, slug: `slug-${id}`, name, description: null, display_order };
}

function makeLink(
  overrides: Partial<QuestionTopicThemeLink> = {}
): QuestionTopicThemeLink {
  return {
    id: "l1",
    theme_id: "t1",
    general_question_id: "q1",
    topic_index: 0,
    topic_title: "見本の論点A",
    ...overrides,
  };
}

const themes = [
  makeTheme("t2", "見本テーマ乙", 2),
  makeTheme("t1", "見本テーマ甲", 1),
];

describe("sortThemes", () => {
  it("並び順の小さい順 → 名前の順に並べ、元の配列は変えない", () => {
    const input = [
      makeTheme("c", "い", 2),
      makeTheme("b", "あ", 2),
      makeTheme("a", "う", 1),
    ];
    expect(sortThemes(input).map((t) => t.id)).toEqual(["a", "b", "c"]);
    expect(input.map((t) => t.id)).toEqual(["c", "b", "a"]);
  });
});

describe("groupThemesByTopic", () => {
  const topics = [topic("見本の論点A"), topic("見本の論点B")];

  it("論点ごとにテーマをまとめ、一覧の順に並べる", () => {
    const grouped = groupThemesByTopic(
      topics,
      [
        makeLink({ id: "l1", theme_id: "t2" }),
        makeLink({ id: "l2", theme_id: "t1" }),
      ],
      themes
    );
    expect(grouped).toEqual({
      0: [
        { slug: "slug-t1", name: "見本テーマ甲" },
        { slug: "slug-t2", name: "見本テーマ乙" },
      ],
    });
  });

  it("見出しが食い違う結び付け・一覧に無いテーマは出さない", () => {
    const grouped = groupThemesByTopic(
      topics,
      [
        makeLink({ id: "l1", topic_title: "作り直す前の見出し" }),
        makeLink({
          id: "l2",
          theme_id: "unpublished",
          topic_index: 1,
          topic_title: "見本の論点B",
        }),
      ],
      themes
    );
    expect(grouped).toEqual({});
  });
});

describe("buildThemeTimeline", () => {
  const sessions = [
    { id: "s2", name: "見本の定例会（新）", start_date: "2026-02-01" },
    { id: "s1", name: "見本の定例会（旧）", start_date: "2025-09-01" },
    { id: "s3", name: "結び付けの無い定例会", start_date: "2025-06-01" },
  ];
  const questions = [
    {
      id: "q3",
      council_session_id: "s2",
      topics: [topic("見本の論点E")],
      session_day: 1,
      question_order: 1,
      meeting_date: "2026-02-10",
    },
    {
      id: "q2",
      council_session_id: "s1",
      topics: [topic("見本の論点C"), topic("見本の論点D")],
      session_day: 1,
      question_order: 2,
      meeting_date: "2025-09-10",
    },
    {
      id: "q1",
      council_session_id: "s1",
      topics: [topic("見本の論点A"), topic("見本の論点B")],
      session_day: 1,
      question_order: 1,
      meeting_date: "2025-09-10",
    },
  ];
  const links = [
    makeLink({
      id: "l3",
      general_question_id: "q3",
      topic_title: "見本の論点E",
    }),
    makeLink({
      id: "l2",
      general_question_id: "q2",
      topic_index: 1,
      topic_title: "見本の論点D",
    }),
    makeLink({
      id: "l1b",
      general_question_id: "q1",
      topic_index: 1,
      topic_title: "見本の論点B",
    }),
    makeLink({ id: "l1a", general_question_id: "q1" }),
  ];
  const followups: QuestionFollowup[] = [
    {
      id: "f1",
      general_question_id: "q1",
      topic_index: 1,
      topic_title: "見本の論点B",
      status: "budgeted",
      occurred_on: "2026-02-05",
      evidence_title: "見本の資料",
      evidence_url: "https://example.com/a.pdf",
      checked_on: "2026-12-10",
    },
  ];

  it("定例会の古い順 → 登壇順 → 論点の順に並べ、結び付けの無い定例会は出さない", () => {
    const timeline = buildThemeTimeline(questions, sessions, links, followups);
    expect(
      timeline.map((g) => [
        g.session.id,
        g.rows.map((r) => `${r.question.id}:${r.topicIndex}`),
      ])
    ).toEqual([
      ["s1", ["q1:0", "q1:1", "q2:1"]],
      ["s2", ["q3:0"]],
    ]);
  });

  it("各行に、その論点の「その後」の記録を付ける", () => {
    const timeline = buildThemeTimeline(questions, sessions, links, followups);
    expect(timeline[0].rows.map((r) => r.followups.length)).toEqual([0, 1, 0]);
    expect(timeline[0].rows[1].title).toBe("見本の論点B");
  });

  it("渡されていない一般質問（下書きなど）・見出しが食い違う結び付け・重なりは外す", () => {
    const timeline = buildThemeTimeline(
      questions,
      sessions,
      [
        makeLink({ id: "x1", general_question_id: "draft-question" }),
        makeLink({ id: "x2", topic_title: "作り直す前の見出し" }),
        makeLink({
          id: "x3",
          general_question_id: "q3",
          topic_title: "見本の論点E",
        }),
        makeLink({
          id: "x4",
          general_question_id: "q3",
          topic_title: "見本の論点E",
        }),
      ],
      []
    );
    expect(timeline).toHaveLength(1);
    expect(timeline[0].rows).toHaveLength(1);
  });
});
