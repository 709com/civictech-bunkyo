import { Info } from "lucide-react";

/** テーマのページに常に出す注記 */
export function ThemeNotice() {
  return (
    <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-mirai-text-secondary">
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      テーマは、運営者が論点の内容を確かめて付けたものです（自動の分類ではありません）。掲載している論点がすべてではなく、付ける作業は定例会ごとに順に進めています。
    </p>
  );
}
