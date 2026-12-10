import { Info } from "lucide-react";

/** 「その後」の記録を書くときの決まり。入力の全ページの上に出す */
export function FollowupGuideNotice() {
  return (
    <div
      role="note"
      className="mb-6 flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <ul className="list-disc space-y-1 pl-4">
        <li>
          書くのは、区の公表資料で確かめた事実だけです。評価の言葉（実現・成果など）や、質問との因果関係は書きません。
        </li>
        <li>
          根拠の資料の名前とリンクは必須です。確かめられないものは、記録を作らず「未確認」のままにします。
        </li>
        <li>
          調べるのは定例会ごとにまとめて行います（一部の議員の分だけが埋まった状態で公開しないため）。
        </li>
        <li>
          保存した記録は下書きです。「公開する」を押すまで、公開側には出ません。
        </li>
      </ul>
    </div>
  );
}
