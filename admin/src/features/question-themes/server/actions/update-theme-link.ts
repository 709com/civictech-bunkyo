"use server";

import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { findGeneralQuestionById } from "@/features/question-followups/server/repositories/question-followups-repository";
import { isFollowupLinked } from "@/features/question-followups/shared/utils/followup-progress";
import { getErrorMessage } from "@/lib/utils/get-error-message";
import type { ThemePublishStatus } from "../../shared/types";
import {
  deleteThemeLinkRecord,
  findThemeLinkById,
  findThemeLinksByQuestionIds,
  updateThemeLinkPublishStatus,
  updateThemeLinkTopicTitle,
} from "../repositories/question-themes-repository";
import { refreshThemeViews } from "../utils/refresh-theme-views";

const STALE_TITLE_ERROR =
  "論点の見出しが、付けたときから変わっています。内容を確かめて、付け直してから公開してください";

/** 結び付け1件を、公開する／下書きに戻す。見出しが食い違うものは公開できない */
export async function setThemeLinkPublishStatus(input: {
  id: string;
  publish_status: ThemePublishStatus;
}) {
  try {
    await requireAdmin();

    if (
      input.publish_status !== "draft" &&
      input.publish_status !== "published"
    ) {
      return { error: "公開の状態が正しくありません" };
    }

    const link = await findThemeLinkById(input.id);
    if (!link) return { error: "結び付けが見つかりません" };

    if (input.publish_status === "published") {
      const question = await findGeneralQuestionById(link.general_question_id);
      if (!question) return { error: "一般質問が見つかりません" };
      if (!isFollowupLinked(question.topics, link)) {
        return { error: STALE_TITLE_ERROR };
      }
    }

    await updateThemeLinkPublishStatus([link.id], input.publish_status);

    await refreshThemeViews(link.general_question_id);
    return { success: true };
  } catch (error) {
    console.error("Set theme link publish status error:", error);
    return {
      error: getErrorMessage(error, "公開の状態の変更中にエラーが発生しました"),
    };
  }
}

/** 一般質問1件の、下書きの結び付けをまとめて公開する（見出しが食い違うものは残す） */
export async function publishThemeLinksOfQuestion(input: {
  general_question_id: string;
}) {
  try {
    await requireAdmin();

    const question = await findGeneralQuestionById(input.general_question_id);
    if (!question) return { error: "一般質問が見つかりません" };

    const links = await findThemeLinksByQuestionIds([question.id]);
    const drafts = links.filter((l) => l.publish_status !== "published");
    const publishable = drafts.filter((l) =>
      isFollowupLinked(question.topics, l)
    );

    await updateThemeLinkPublishStatus(
      publishable.map((l) => l.id),
      "published"
    );

    await refreshThemeViews(question.id);
    return {
      success: true,
      published: publishable.length,
      skipped: drafts.length - publishable.length,
    };
  } catch (error) {
    console.error("Publish theme links error:", error);
    return {
      error: getErrorMessage(
        error,
        "まとめて公開する途中でエラーが発生しました"
      ),
    };
  }
}

/** 見出しが変わった論点に付け直す（人が同じ論点だと確かめたうえで）。下書きに戻る */
export async function relinkThemeLink(input: { id: string }) {
  try {
    await requireAdmin();

    const link = await findThemeLinkById(input.id);
    if (!link) return { error: "結び付けが見つかりません" };

    const question = await findGeneralQuestionById(link.general_question_id);
    if (!question) return { error: "一般質問が見つかりません" };

    const topic = question.topics[link.topic_index];
    if (!topic) {
      return {
        error: "この位置に論点がありません（論点の数が変わっています）",
      };
    }

    await updateThemeLinkTopicTitle(link.id, topic.title);

    await refreshThemeViews(question.id);
    return { success: true };
  } catch (error) {
    console.error("Relink theme link error:", error);
    return {
      error: getErrorMessage(error, "付け直しの途中でエラーが発生しました"),
    };
  }
}

/** 結び付けを外す（付け間違いを直すため） */
export async function removeThemeLink(input: { id: string }) {
  try {
    await requireAdmin();

    const link = await findThemeLinkById(input.id);
    if (!link) return { error: "結び付けが見つかりません" };

    await deleteThemeLinkRecord(link.id);

    await refreshThemeViews(link.general_question_id);
    return { success: true };
  } catch (error) {
    console.error("Remove theme link error:", error);
    return {
      error: getErrorMessage(error, "テーマを外す途中でエラーが発生しました"),
    };
  }
}
