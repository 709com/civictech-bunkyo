import { Info } from "lucide-react";

/** テーマを付けるときの決まり。入力の全ページの上に出す */
export function ThemeGuideNotice() {
  return (
    <div
      role="note"
      className="mb-6 flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <ul className="list-disc space-y-1 pl-4">
        <li>
          テーマは、論点の内容を人が確かめて付けます（キーワードなどで自動では付けません）。
        </li>
        <li>1つの論点に付けられるテーマは2つまでです。</li>
        <li>
          付ける作業は定例会ごとにまとめて行います（一部の議員の分だけが付いた状態で公開しないため）。
        </li>
        <li>
          テーマも結び付けも、保存しただけでは下書きです。両方を「公開する」にするまで、公開側には出ません。
        </li>
      </ul>
    </div>
  );
}
