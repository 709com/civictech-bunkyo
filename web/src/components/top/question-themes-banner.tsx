import { ArrowRight, Tags } from "lucide-react";
import Link from "next/link";

/** トップページから「テーマ別の歩み」への入口 */
export function QuestionThemesBanner() {
  return (
    <Link
      href="/themes"
      className="flex items-center justify-between gap-4 bg-card border border-border rounded-lg px-5 py-4 hover:border-primary transition-colors"
    >
      <div className="flex items-start gap-3">
        <Tags className="w-6 h-6 text-primary shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-mirai-text">テーマ別の歩み</p>
          <p className="mt-0.5 text-sm text-mirai-text-secondary">
            一般質問の論点を、テーマごとに年表の形で掲載しています
          </p>
        </div>
      </div>
      <ArrowRight className="w-5 h-5 text-mirai-text-muted shrink-0" />
    </Link>
  );
}
