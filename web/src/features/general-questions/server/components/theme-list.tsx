import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { QuestionTheme } from "../../shared/types";
import { sortThemes } from "../../shared/utils/themes";

interface ThemeListProps {
  themes: QuestionTheme[];
}

/** テーマの一覧（運営者が決めた並び順） */
export function ThemeList({ themes }: ThemeListProps) {
  if (themes.length === 0) {
    return (
      <p className="py-16 text-center text-mirai-text-secondary">
        現在、テーマを準備中です。
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {sortThemes(themes).map((theme) => (
        <li key={theme.id}>
          <Link
            href={`/themes/${theme.slug}`}
            className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card px-5 py-4 transition-colors hover:border-primary"
          >
            <div className="min-w-0">
              <p className="font-bold text-mirai-text">{theme.name}</p>
              {theme.description && (
                <p className="mt-0.5 text-sm text-mirai-text-secondary">
                  {theme.description}
                </p>
              )}
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-mirai-text-muted" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
