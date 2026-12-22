"use server";

import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { getErrorMessage } from "@/lib/utils/get-error-message";
import type { ThemePublishStatus } from "../../shared/types";
import {
  findThemeById,
  updateThemePublishStatus,
} from "../repositories/question-themes-repository";
import { refreshThemeViews } from "../utils/refresh-theme-views";

/** テーマを公開する／下書きに戻す（下書きのテーマは、結び付けが公開中でも外に出ない） */
export async function setThemePublishStatus(input: {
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

    const existing = await findThemeById(input.id);
    if (!existing) return { error: "テーマが見つかりません" };

    await updateThemePublishStatus(input.id, input.publish_status);

    await refreshThemeViews();
    return { success: true };
  } catch (error) {
    console.error("Set theme publish status error:", error);
    return {
      error: getErrorMessage(error, "公開の状態の変更中にエラーが発生しました"),
    };
  }
}
