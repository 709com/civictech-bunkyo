import { describe, expect, it } from "vitest";
import { isTopicSnapshotCurrent } from "./topic-snapshot";

const topics = [{ title: "見本の論点A" }, { title: " 見本の論点B " }];

describe("isTopicSnapshotCurrent", () => {
  it("位置と見出しが今の論点と合っていれば true（前後の空白は無視）", () => {
    expect(
      isTopicSnapshotCurrent(topics, {
        topic_index: 1,
        topic_title: "見本の論点B",
      })
    ).toBe(true);
  });

  it("見出しが食い違うときは false", () => {
    expect(
      isTopicSnapshotCurrent(topics, {
        topic_index: 0,
        topic_title: "作り直す前の見出し",
      })
    ).toBe(false);
  });

  it("位置が論点の数の外にあるときは false", () => {
    expect(
      isTopicSnapshotCurrent(topics, {
        topic_index: 2,
        topic_title: "見本の論点A",
      })
    ).toBe(false);
  });
});
