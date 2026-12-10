-- =============================================================
-- 一般質問の「その後」の記録（質問の追跡帳）
-- =============================================================
-- 2026-12-10 先生の決定：小木さんのサイト（区の記録のAI検索）と重ならない見せ方として、
-- 一般質問の論点ごとに「その後どうなったか」を、根拠の資料つきで載せる。
--
-- このファイルは「表の形」だけを作る。データは1行も入れない
-- （入れるのは管理画面から。1件ずつ人が調べて書く）。
--
-- 守ること
--   ・今ある表は消さない・名前を変えない・列も変えない（新しい表を1つ足すだけ）。
--   ・RLS を有効にし、ポリシーは作らない（だれでも拒否）。
--     さらに anon / authenticated の権限を取り上げる（二重の守り）。
--     読み書きはサーバー側の service_role の鍵からだけ。
--   ・評価の言葉を入れる場所を作らない：状態は「起きた事実」を表す4つの決まった値だけ。
--     自由に書ける感想・コメントの列は作らない。
--   ・根拠のない記録を作らせない：資料名とリンクは必須。
--   ・「未確認」は値として持たない（この表に行が無い論点＝まだ調べていない）。
--   ・既定は「下書き」（書き忘れても外に出ない側）。

create table public.question_followups (
  id                  uuid primary key default gen_random_uuid(),
  -- 一般質問が消えるときに、人が調べた記録まで一緒に消えないよう restrict にする
  general_question_id uuid not null
                        references public.general_questions(id) on delete restrict,
  topic_index         integer not null check (topic_index >= 0),
  -- 見出しの無い論点（原文に見出しにあたる言い回しが無いもの）もあるので、空も認める
  topic_title         text not null,
  status              text not null
                        check (status in ('answer_only', 'in_plan', 'budgeted', 'started')),
  occurred_on         date,
  evidence_title      text not null check (btrim(evidence_title) <> ''),
  evidence_url        text not null check (evidence_url ~ '^https?://[^[:space:]]+$'),
  checked_on          date not null,
  publish_status      text not null default 'draft'
                        check (publish_status in ('draft', 'published')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index question_followups_question_idx
  on public.question_followups (general_question_id, topic_index);
create index question_followups_publish_status_idx
  on public.question_followups (publish_status);

comment on table public.question_followups is
  '一般質問の論点ごとの「その後」の記録。1行＝1つの出来事（根拠の資料つき）。行が無い論点は「未確認」';
comment on column public.question_followups.general_question_id is 'どの一般質問の記録か';
comment on column public.question_followups.topic_index is
  '論点の位置（general_questions.topics の何番目か。先頭が0）';
comment on column public.question_followups.topic_title is
  '記録したときの論点の見出しの写し。今の見出しと食い違う記録は、公開側には出さない（付け先のずれを防ぐ）';
comment on column public.question_followups.status is
  'answer_only＝答弁のみ／in_plan＝計画・方針に記載／budgeted＝予算に計上／started＝事業開始';
comment on column public.question_followups.occurred_on is
  'その出来事が起きた日（資料の日付）。分からなければ空のまま';
comment on column public.question_followups.evidence_title is '根拠の資料の名前（例：令和9年度予算案の概要 12ページ）';
comment on column public.question_followups.evidence_url is '根拠の資料のリンク';
comment on column public.question_followups.checked_on is '人が資料を確かめた日';
comment on column public.question_followups.publish_status is 'draft＝下書き（外に出ない）／published＝公開';

create trigger update_question_followups_updated_at
  before update on public.question_followups
  for each row execute function update_updated_at_column();

alter table public.question_followups enable row level security;
revoke all on public.question_followups from anon, authenticated;
