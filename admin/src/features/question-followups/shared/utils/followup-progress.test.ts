import { describe, expect, it } from "vitest";
import {
  isFollowupLinked,
  summarizeFollowupProgress,
  todayInJapan,
} from "./followup-progress";

const topics = [{ title: "見本の論点A" }, { title: "見本の論点B" }];

describe("isFollowupLinked", () => {
  it("位置と見出しが今の論点と合っていれば true", () => {
    expect(
      isFollowupLinked(topics, { topic_index: 1, topic_title: "見本の論点B" })
    ).toBe(true);
  });

  it("見出しが食い違う・位置が外にあるときは false", () => {
    expect(
      isFollowupLinked(topics, { topic_index: 1, topic_title: "古い見出し" })
    ).toBe(false);
    expect(
      isFollowupLinked(topics, { topic_index: 2, topic_title: "見本の論点B" })
    ).toBe(false);
  });
});

describe("summarizeFollowupProgress", () => {
  it("公開中の記録がある論点の数と、下書きの数を数える", () => {
    expect(
      summarizeFollowupProgress(topics, [
        {
          topic_index: 0,
          topic_title: "見本の論点A",
          publish_status: "published",
        },
        {
          topic_index: 0,
          topic_title: "見本の論点A",
          publish_status: "published",
        },
        { topic_index: 1, topic_title: "見本の論点B", publish_status: "draft" },
        {
          topic_index: 1,
          topic_title: "古い見出し",
          publish_status: "published",
        },
      ])
    ).toEqual({ topicCount: 2, publishedTopicCount: 1, draftCount: 1 });
  });
});

describe("todayInJapan", () => {
  it("日本時間の日付を返す（UTC の15時を過ぎると翌日）", () => {
    expect(todayInJapan(new Date("2026-12-10T14:59:00Z"))).toBe("2026-12-10");
    expect(todayInJapan(new Date("2026-12-10T15:00:00Z"))).toBe("2026-12-11");
  });
});
