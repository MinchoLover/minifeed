create extension if not exists pgcrypto with schema extensions;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  avatar_url text,
  created_at timestamptz not null default now(),
  constraint profiles_username_trimmed check (username = btrim(username)),
  constraint profiles_username_length check (char_length(username) between 3 and 40),
  constraint profiles_username_format check (username ~ '^[a-z0-9][a-z0-9_-]{2,39}$')
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  author_handle text not null,
  author_avatar_url text,
  image_url text not null,
  image_alt text not null,
  caption text not null,
  created_at timestamptz not null default now(),
  constraint posts_author_name_trimmed check (author_name = btrim(author_name)),
  constraint posts_author_name_length check (char_length(author_name) between 1 and 40),
  constraint posts_author_handle_format check (author_handle ~ '^[a-z0-9][a-z0-9._]{1,29}$'),
  constraint posts_image_url_local check (image_url ~ '^/posts/[a-z0-9-]+\.(jpg|jpeg|png|webp)$'),
  constraint posts_image_alt_trimmed check (image_alt = btrim(image_alt)),
  constraint posts_image_alt_length check (char_length(image_alt) between 1 and 160),
  constraint posts_caption_trimmed check (caption = btrim(caption)),
  constraint posts_caption_length check (char_length(caption) between 1 and 500)
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  constraint comments_body_trimmed check (body = btrim(body)),
  constraint comments_body_length check (char_length(body) between 1 and 200)
);

create index posts_created_at_id_idx
  on public.posts (created_at desc, id desc);

create index comments_post_created_at_id_idx
  on public.comments (post_id, created_at asc, id asc);

create index comments_author_id_idx
  on public.comments (author_id);

create or replace function public.create_minifeed_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username, created_at)
  values (
    new.id,
    'guest-' || replace(new.id::text, '-', ''),
    coalesce(new.created_at, now())
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.create_minifeed_profile() from public;

drop trigger if exists minifeed_create_profile on auth.users;

create trigger minifeed_create_profile
  after insert on auth.users
  for each row execute function public.create_minifeed_profile();

insert into public.profiles (id, username, created_at)
select
  users.id,
  'guest-' || replace(users.id::text, '-', ''),
  coalesce(users.created_at, now())
from auth.users as users
on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;

revoke all on table public.profiles, public.posts, public.comments
  from public, anon, authenticated;

grant select on table public.profiles, public.posts, public.comments
  to anon, authenticated;

grant insert, delete on table public.comments
  to authenticated;

create policy profiles_public_read
  on public.profiles
  for select
  to anon, authenticated
  using (true);

create policy posts_public_read
  on public.posts
  for select
  to anon, authenticated
  using (true);

create policy comments_public_read
  on public.comments
  for select
  to anon, authenticated
  using (true);

create policy comments_insert_own
  on public.comments
  for insert
  to authenticated
  with check (
    (select auth.uid()) is not null
    and author_id = (select auth.uid())
  );

create policy comments_delete_own
  on public.comments
  for delete
  to authenticated
  using (author_id = (select auth.uid()));

create or replace function public.list_feed_posts(
  p_cursor_created_at timestamptz default null,
  p_cursor_id uuid default null,
  p_limit integer default 11
)
returns table (
  id uuid,
  author_name text,
  author_handle text,
  author_avatar_url text,
  image_url text,
  image_alt text,
  caption text,
  created_at timestamptz,
  comment_count bigint,
  recent_comments jsonb
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    posts.id,
    posts.author_name,
    posts.author_handle,
    posts.author_avatar_url,
    posts.image_url,
    posts.image_alt,
    posts.caption,
    posts.created_at,
    (
      select count(*)
      from public.comments as comments
      where comments.post_id = posts.id
    ) as comment_count,
    coalesce(
      (
        select jsonb_agg(to_jsonb(recent) order by recent.created_at asc, recent.id asc)
        from (
          select
            comments.id,
            comments.body,
            comments.created_at,
            profiles.username as author_username
          from public.comments as comments
          join public.profiles as profiles on profiles.id = comments.author_id
          where comments.post_id = posts.id
          order by comments.created_at desc, comments.id desc
          limit 2
        ) as recent
      ),
      '[]'::jsonb
    ) as recent_comments
  from public.posts as posts
  where
    (p_cursor_created_at is null and p_cursor_id is null)
    or (
      p_cursor_created_at is not null
      and p_cursor_id is not null
      and (posts.created_at, posts.id) < (p_cursor_created_at, p_cursor_id)
    )
  order by posts.created_at desc, posts.id desc
  limit least(greatest(coalesce(p_limit, 11), 1), 25);
$$;

revoke all on function public.list_feed_posts(timestamptz, uuid, integer)
  from public;

grant execute on function public.list_feed_posts(timestamptz, uuid, integer)
  to anon, authenticated;
