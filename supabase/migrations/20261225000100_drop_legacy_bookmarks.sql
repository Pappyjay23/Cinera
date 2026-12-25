-- Legacy cleanup: apply ONLY after the Watchlist 2.0 frontend is deployed.
--
-- Copies any bookmarks created on the legacy frontend since the foundation
-- migration, then removes public.bookmarks. Until this runs, the previously
-- deployed site keeps working against the legacy table.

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
			end,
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

drop table if exists public.bookmarks;
