import { ExternalLink } from "lucide-react";
import type { QuestionFollowup } from "../../shared/types";
import {
  getFollowupStatusLabel,
  UNCONFIRMED_LABEL,
} from "../../shared/utils/followups";
import { formatMeetingDate } from "../../shared/utils/speaking-order";

interface TopicFollowupsProps {
  /** この論点の記録（groupFollowupsByTopic を通したもの）。空なら「未確認」 */
  followups: QuestionFollowup[];
}

/**
 * 論点ごとの「その後の記録」の欄。
 * 状態（起きた事実）・起きた日・根拠の資料へのリンク・確かめた日だけを出す。評価の言葉は出さない。
 * 状態を持たない部品なので、Server Component からも Client Component からも使える。
 */
export function TopicFollowups({ followups }: TopicFollowupsProps) {
  return (
    <div className="rounded-lg border border-border bg-mirai-surface px-4 py-3">
      <p className="text-xs font-bold text-mirai-text-secondary">
        その後の記録
      </p>
      {followups.length === 0 ? (
        <p className="mt-1 text-sm text-mirai-text-secondary">
          {UNCONFIRMED_LABEL}
          <span className="ml-1 text-xs">（まだ調べていません）</span>
        </p>
      ) : (
        <ul className="mt-2 flex flex-col gap-3">
          {followups.map((f) => (
            <li key={f.id} className="text-sm text-mirai-text">
              <p className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-border bg-card px-2 py-0.5 text-xs font-bold">
                  {getFollowupStatusLabel(f.status)}
                </span>
                {f.occurred_on && (
                  <span className="text-xs text-mirai-text-secondary">
                    {formatMeetingDate(f.occurred_on)}
                  </span>
                )}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-mirai-text-secondary">
                根拠の資料：
                <a
                  href={f.evidence_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary-accent hover:underline"
                >
                  {f.evidence_title}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <span className="block">
                  （{formatMeetingDate(f.checked_on)} 確認）
                </span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
