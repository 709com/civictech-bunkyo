-- =============================================================
-- 一般質問の「テーマ別の歩み」（テーマの一覧と、論点との結び付け）
-- =============================================================
-- 2026-12-10 先生の決定：一般質問の論点に人がテーマを付け、テーマごとに年表の形で並べる。
-- 2026-10-19 に取り除いた「キーワードによる自動の分類」とは別物（自動では付けない）。
--
-- このファイルは「表の形」だけを作る。データは1行も入れない
-- （テーマの一覧は先生が決める。結び付けは、人が確かめて管理画面から入れる）。
--
-- 守ること
--   ・今ある表は消さない・名前を変えない・列も変えない（新しい表を2つ足すだけ）。
--   ・RLS を有効にし、ポリシーは作らない（だれでも拒否）。
--     さらに anon / authenticated の権限を取り上げる（二重の守り）。
--   ・既定は「下書き」（書き忘れても外に出ない側）。
--   ・同じ論点に同じテーマを二重に付けさせない。
--     「1つの論点に付けるテーマは2つまで」は、管理画面の保存の処理で守る。

create table public.question_themes (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name           text not null check (btrim(name) <> ''),
  description    text,
  display_order  integer not null default 0,
  publish_status text not null default 'draft'
                   check (publish_status in ('draft', 'published')),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

comment on table public.question_themes is '一般質問のテーマの一覧（人が決める。自動では作らない）';
comment on column public.question_themes.slug is 'URL に使う名前（半角の英小文字・数字・ハイフン）';
comment on column public.question_themes.name is 'テーマの名前（画面に出す）';
comment on column public.question_themes.description is 'テーマの説明（任意。どんな論点を入れるか）';
comment on column public.question_themes.display_order is '一覧での並び順（小さい順）';
comment on column public.question_themes.publish_status is 'draft＝下書き（外に出ない）／published＝公開';

create table public.question_topic_themes (
  id                  uuid primary key default gen_random_uuid(),
  -- テーマや一般質問が消えるときに、人が付けた結び付けまで黙って消えないよう restrict にする
  theme_id            uuid not null
                        references public.question_themes(id) on delete restrict,
  general_question_id uuid not null
                        references public.general_questions(id) on delete restrict,
  topic_index         integer not null check (topic_index >= 0),
  topic_title         text not null,
  publish_status      text not null default 'draft'
                        check (publish_status in ('draft', 'published')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint question_topic_themes_unique
    unique (theme_id, general_question_id, topic_index)
);

create index question_topic_themes_question_idx
  on public.question_topic_themes (general_question_id, topic_index);

comment on table public.question_topic_themes is
  '一般質問の論点とテーマの結び付け（人が確かめて付ける）';
comment on column public.question_topic_themes.topic_index is
  '論点の位置（general_questions.topics の何番目か。先頭が0）';
comment on column public.question_topic_themes.topic_title is
  '付けたときの論点の見出しの写し。今の見出しと食い違う結び付けは、公開側には出さない（付け先のずれを防ぐ）';
comment on column public.question_topic_themes.publish_status is 'draft＝下書き（外に出ない）／published＝公開';

create trigger update_question_themes_updated_at
  before update on public.question_themes
  for each row execute function update_updated_at_column();

create trigger update_question_topic_themes_updated_at
  before update on public.question_topic_themes
  for each row execute function update_updated_at_column();

alter table public.question_themes enable row level security;
alter table public.question_topic_themes enable row level security;
revoke all on public.question_themes from anon, authenticated;
revoke all on public.question_topic_themes from anon, authenticated;
