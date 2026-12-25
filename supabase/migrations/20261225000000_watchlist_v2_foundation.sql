-- Watchlist 2.0 foundation
--
-- Adds a typed watchlist table keyed by (user, media_type, media_id) so TMDB
-- movie and TV IDs can never collide, plus per-user status, rating, and notes.
--
-- Rollout note: the legacy public.bookmarks table is intentionally left in
-- place so the currently deployed frontend keeps working during review. Its
-- rows are copied here once; it is dropped by the follow-up cleanup migration
-- after the Watchlist 2.0 frontend is live.

create table if not exists public.watchlist_items (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
	media_type text not null,
	media_id bigint not null,
	media_snapshot jsonb not null default '{}'::jsonb,
	status text not null default 'want_to_watch',
	user_rating smallint,
	note text,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),

	constraint watchlist_items_user_media_unique unique (user_id, media_type, media_id),
	constraint watchlist_items_media_type_check check (media_type in ('movie', 'tv')),
	constraint watchlist_items_media_id_check check (media_id > 0),
	constraint watchlist_items_media_snapshot_check check (jsonb_typeof(media_snapshot) = 'object'),
	constraint watchlist_items_status_check check (status in ('want_to_watch', 'watching', 'watched')),
	constraint watchlist_items_user_rating_check check (user_rating is null or user_rating between 1 and 5),
	constraint watchlist_items_note_check check (note is null or char_length(note) <= 500)
);

comment on table public.watchlist_items is
	'Per-user watchlist. Typed TMDB identity plus status, personal rating, and notes; display fields live in media_snapshot.';

create index if not exists watchlist_items_user_status_idx
	on public.watchlist_items (user_id, status);

alter table public.watchlist_items enable row level security;

-- Only signed-in users may touch this table, and only their own rows.
revoke all on table public.watchlist_items from public, anon;
grant select, insert, update, delete on table public.watchlist_items to authenticated;
grant all on table public.watchlist_items to service_role;

drop policy if exists "Users can view their own watchlist items" on public.watchlist_items;
create policy "Users can view their own watchlist items"
	on public.watchlist_items
	for select
	to authenticated
	using ((select auth.uid()) = user_id);

drop policy if exists "Users can add their own watchlist items" on public.watchlist_items;
create policy "Users can add their own watchlist items"
	on public.watchlist_items
	for insert
	to authenticated
	with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own watchlist items" on public.watchlist_items;
create policy "Users can update their own watchlist items"
	on public.watchlist_items
	for update
	to authenticated
	using ((select auth.uid()) = user_id)
	with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own watchlist items" on public.watchlist_items;
create policy "Users can delete their own watchlist items"
	on public.watchlist_items
	for delete
	to authenticated
	using ((select auth.uid()) = user_id);

create or replace function public.watchlist_items_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
	new.updated_at = pg_catalog.now();
	return new;
end;
$$;

revoke all on function public.watchlist_items_set_updated_at() from public, anon, authenticated;

drop trigger if exists watchlist_items_set_updated_at on public.watchlist_items;
create trigger watchlist_items_set_updated_at
	before update on public.watchlist_items
	for each row
	execute function public.watchlist_items_set_updated_at();

-- One-time backfill from the legacy bookmarks table. Safe on fresh databases
-- where bookmarks never existed.
do $$
begin
	if to_regclass('public.bookmarks') is not null then
		insert into public.watchlist_items (
			user_id,
			media_type,
			media_id,
			media_snapshot,
			status,
			created_at,
			updated_at
		)
		select
			b.user_id,
			case
				when lower(coalesce(b.movie_data ->> 'mediaType', b.movie_data ->> 'media_type', '')) = 'tv'
					then 'tv'
				else 'movie'
			end as media_type,
			b.movie_id,
			jsonb_build_object(
				'id', b.movie_id,
				'mediaType', case
					when lower(coalesce(b.movie_data ->> 'mediaType', b.movie_data ->> 'media_type', '')) = 'tv'
						then 'tv'
					else 'movie'
				end,
				'title', coalesce(b.movie_data ->> 'title', 'Untitled'),
				'year', coalesce(b.movie_data ->> 'year', ''),
				'image', coalesce(b.movie_data ->> 'image', ''),
				'hoverImage', coalesce(b.movie_data ->> 'hoverImage', ''),
				'genre', coalesce(b.movie_data ->> 'genre', ''),
				'rating', coalesce(b.movie_data ->> 'rating', '')
			),
			'want_to_watch',
			coalesce(b.created_at, now()),
			coalesce(b.created_at, now())
		from public.bookmarks b
		where b.user_id is not null
			and b.movie_id is not null
		on conflict (user_id, media_type, media_id) do nothing;
	end if;
end;
$$;
