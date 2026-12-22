import Link from "next/link";
import {
  FOLLOWUP_STATUS_DESCRIPTIONS,
  FOLLOWUP_STATUS_LABELS,
  FOLLOWUP_STATUSES,
  type FollowupFilter,
  UNCONFIRMED_DESCRIPTION,
  UNCONFIRMED_LABEL,
} from "../../shared/utils/followups";

interface FollowupFilterNavProps {
  sessionSlug: string;
  current: FollowupFilter;
}

/** 「その後の記録」の一覧の絞り込み（状態ごと）と、状態の言葉の説明 */
export function FollowupFilterNav({
  sessionSlug,
  current,
}: FollowupFilterNavProps) {
  const base = `/sessions/${sessionSlug}/followups`;
  const options: { key: FollowupFilter; label: string; href: string }[] = [
    { key: null, label: "すべて", href: base },
    ...FOLLOWUP_STATUSES.map((status) => ({
      key: status,
      label: FOLLOWUP_STATUS_LABELS[status],
      href: `${base}?status=${status}`,
    })),
    {
      key: "unconfirmed",
      label: UNCONFIRMED_LABEL,
      href: `${base}?status=unconfirmed`,
    },
  ];

  return (
    <div className="mb-6">
      <nav aria-label="状態で絞り込む">
        <ul className="flex flex-wrap gap-2">
          {options.map((option) => (
            <li key={option.key ?? "all"}>
              {option.key === current ? (
                <span
                  aria-current="page"
                  className="inline-block rounded-full border border-primary bg-primary px-3 py-1 text-sm text-primary-foreground"
                >
                  {option.label}
                </span>
              ) : (
                <Link
                  href={option.href}
                  className="inline-block rounded-full border border-border bg-card px-3 py-1 text-sm text-mirai-text hover:border-primary"
                >
                  {option.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
      <details className="mt-3 text-xs leading-relaxed text-mirai-text-secondary">
        <summary className="cursor-pointer">状態の言葉の意味</summary>
        <dl className="mt-2 flex flex-col gap-1">
          {FOLLOWUP_STATUSES.map((status) => (
            <div key={status}>
              <dt className="inline font-bold">
                {FOLLOWUP_STATUS_LABELS[status]}：
              </dt>
              <dd className="inline">{FOLLOWUP_STATUS_DESCRIPTIONS[status]}</dd>
            </div>
          ))}
          <div>
            <dt className="inline font-bold">{UNCONFIRMED_LABEL}：</dt>
            <dd className="inline">{UNCONFIRMED_DESCRIPTION}</dd>
          </div>
        </dl>
      </details>
    </div>
  );
}
