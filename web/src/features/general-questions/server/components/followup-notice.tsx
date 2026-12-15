import { Info } from "lucide-react";

/** 「その後の記録」に常に出す注記 */
export function FollowupNotice() {
  return (
    <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-mirai-text-secondary">
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      「その後の記録」は、区の公表資料で確かめられた事実だけを載せています。質問と区の動きの因果関係や、質問・答弁の評価を示すものではありません。
    </p>
  );
}
