-- Cinera public demo account seed
--
-- Credentials (intentionally public showcase account):
--   Email:    demo@cinera.app
--   Password: CineraDemo!2026
--
-- Safe to re-run: the demo user's password/metadata and watchlist rows are
-- reset to a fresh, curated set. Apply after the Watchlist 2.0 migration.
--
-- The demo watchlist is reset automatically whenever a visitor launches the
-- one-click demo, and can also be reset from the in-app demo banner.

-- Create or refresh the demo auth user, then seed its watchlist.
do $$
declare
	demo_id uuid := '00000000-0000-4000-8000-000000000002';
	demo_email text := 'demo@cinera.app';
	demo_password text := 'CineraDemo!2026';
begin
	insert into auth.users (
		instance_id,
		id,
		aud,
		role,
		email,
		encrypted_password,
		email_confirmed_at,
		raw_app_meta_data,
		raw_user_meta_data,
		created_at,
		updated_at,
		confirmation_token,
		email_change,
		email_change_token_new,
		recovery_token
	)
	values (
		'00000000-0000-0000-0000-000000000000',
		demo_id,
		'authenticated',
		'authenticated',
		demo_email,
		extensions.crypt(demo_password, extensions.gen_salt('bf')),
		pg_catalog.now(),
		'{"provider":"email","providers":["email"]}'::jsonb,
		'{"first_name":"Demo","last_name":"Explorer","full_name":"Demo Explorer","name":"Demo Explorer","email_verified":true}'::jsonb,
		pg_catalog.now(),
		pg_catalog.now(),
		'',
		'',
		'',
		''
	)
	on conflict (id) do update
		set email = excluded.email,
			encrypted_password = excluded.encrypted_password,
			email_confirmed_at = coalesce(auth.users.email_confirmed_at, excluded.email_confirmed_at),
			raw_app_meta_data = excluded.raw_app_meta_data,
			raw_user_meta_data = excluded.raw_user_meta_data,
			updated_at = pg_catalog.now();

	insert into auth.identities (
		provider_id,
		user_id,
		identity_data,
		provider,
		last_sign_in_at,
		created_at,
		updated_at
	)
	values (
		demo_id::text,
		demo_id,
		jsonb_build_object(
			'sub', demo_id::text,
			'email', demo_email,
			'email_verified', true,
			'first_name', 'Demo',
			'last_name', 'Explorer',
			'full_name', 'Demo Explorer',
			'name', 'Demo Explorer'
		),
		'email',
		pg_catalog.now(),
		pg_catalog.now(),
		pg_catalog.now()
	)
	on conflict (provider_id, provider) do update
		set user_id = excluded.user_id,
			identity_data = excluded.identity_data,
			updated_at = pg_catalog.now();

	delete from public.watchlist_items where user_id = demo_id;

	insert into public.watchlist_items (
		user_id,
		media_type,
		media_id,
		media_snapshot,
		status,
		user_rating,
		note,
		created_at
	)
	values
		(
			demo_id,
			'tv',
			95396,
			jsonb_build_object(
				'id', 95396,
				'mediaType', 'tv',
				'title', 'Severance',
				'year', '2022',
				'image', 'https://image.tmdb.org/t/p/w342/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/ixgFmf1X59PUZam2qbAfskx2gQr.jpg',
				'genre', 'Drama',
				'rating', '8.4'
			),
			'watching',
			10,
			'Season 2 is unreal — the production design alone is worth it.',
			pg_catalog.now() - interval '1 hour'
		),
		(
			demo_id,
			'tv',
			126308,
			jsonb_build_object(
				'id', 126308,
				'mediaType', 'tv',
				'title', 'Shogun',
				'year', '2024',
				'image', 'https://image.tmdb.org/t/p/w342/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/bwSmgmd90hCWwqOKQYTEraeOZhJ.jpg',
				'genre', 'Drama',
				'rating', '8.4'
			),
			'want_to_watch',
			null,
			'Everyone keeps telling me to start this.',
			pg_catalog.now() - interval '5 hours'
		),
		(
			demo_id,
			'movie',
			693134,
			jsonb_build_object(
				'id', 693134,
				'mediaType', 'movie',
				'title', 'Dune: Part Two',
				'year', '2024',
				'image', 'https://image.tmdb.org/t/p/w342/6izwz7rsy95ARzTR3poZ8H6c5pp.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/24Ov8wnusgnzXwjV1eDm0Lzo5da.jpg',
				'genre', 'Science Fiction',
				'rating', '8.1'
			),
			'watched',
			10,
			'Villeneuve at the top of his game. The sound design is a character of its own.',
			pg_catalog.now() - interval '1 day'
		),
		(
			demo_id,
			'tv',
			136315,
			jsonb_build_object(
				'id', 136315,
				'mediaType', 'tv',
				'title', 'The Bear',
				'year', '2022',
				'image', 'https://image.tmdb.org/t/p/w342/eKfVzzEazSIjJMrw9ADa2x8ksLz.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/aJtG4txtmiRHwAAqENQHZvBs6kY.jpg',
				'genre', 'Drama',
				'rating', '8.1'
			),
			'watching',
			8,
			'Stressful in the best way. Every episode feels like a short film.',
			pg_catalog.now() - interval '2 days'
		),
		(
			demo_id,
			'tv',
			83867,
			jsonb_build_object(
				'id', 83867,
				'mediaType', 'tv',
				'title', 'Andor',
				'year', '2022',
				'image', 'https://image.tmdb.org/t/p/w342/khZqmwHQicTYoS7Flreb9EddFZC.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/ajztm40qDPqMONaSJhQ2PaNe2Xd.jpg',
				'genre', 'Sci-Fi & Fantasy',
				'rating', '8.3'
			),
			'want_to_watch',
			null,
			'Next on the list after Severance.',
			pg_catalog.now() - interval '3 days'
		),
		(
			demo_id,
			'movie',
			329865,
			jsonb_build_object(
				'id', 329865,
				'mediaType', 'movie',
				'title', 'Arrival',
				'year', '2016',
				'image', 'https://image.tmdb.org/t/p/w342/pEzNVQfdzYDzVK0XqxERIw2x2se.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/8MUZz7oPXQftFTslZpRP3CVMOoq.jpg',
				'genre', 'Drama',
				'rating', '7.6'
			),
			'watched',
			10,
			'Quiet, devastating science fiction. A film I keep coming back to.',
			pg_catalog.now() - interval '5 days'
		),
		(
			demo_id,
			'movie',
			545611,
			jsonb_build_object(
				'id', 545611,
				'mediaType', 'movie',
				'title', 'Everything Everywhere All at Once',
				'year', '2022',
				'image', 'https://image.tmdb.org/t/p/w342/u68AjlvlutfEIcpmbYpKcdi09ut.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/fIwiFha3WPu5nHkBeMQ4GzEk0Hv.jpg',
				'genre', 'Action',
				'rating', '7.7'
			),
			'watched',
			8,
			'Chaotic, funny, and somehow deeply moving.',
			pg_catalog.now() - interval '8 days'
		),
		(
			demo_id,
			'movie',
			129,
			jsonb_build_object(
				'id', 129,
				'mediaType', 'movie',
				'title', 'Spirited Away',
				'year', '2001',
				'image', 'https://image.tmdb.org/t/p/w342/jUo8cNmU400WtZiJss45HNXlQ2e.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/mSDsSDwaP3E7dEfUPWy4J0djt4O.jpg',
				'genre', 'Animation',
				'rating', '8.5'
			),
			'watched',
			10,
			'Comfort cinema. Still magical every time.',
			pg_catalog.now() - interval '12 days'
		);
end;
$$;

-- Authenticated RPC used right after one-click demo sign-in and by the in-app
-- "Reset demo" button. Runs as the caller (RLS enforced), and only the demo
-- account can pass the identity check.
create or replace function public.reset_demo_watchlist()
returns void
language plpgsql
set search_path = ''
as $$
declare
	demo_id uuid := '00000000-0000-4000-8000-000000000002';
begin
	if auth.uid() is distinct from demo_id then
		raise exception 'Only the demo account can reset the demo watchlist'
			using errcode = '42501';
	end if;

	delete from public.watchlist_items where user_id = demo_id;

	insert into public.watchlist_items (
		user_id,
		media_type,
		media_id,
		media_snapshot,
		status,
		user_rating,
		note,
		created_at
	)
	values
		(
			demo_id,
			'tv',
			95396,
			jsonb_build_object(
				'id', 95396,
				'mediaType', 'tv',
				'title', 'Severance',
				'year', '2022',
				'image', 'https://image.tmdb.org/t/p/w342/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/ixgFmf1X59PUZam2qbAfskx2gQr.jpg',
				'genre', 'Drama',
				'rating', '8.4'
			),
			'watching',
			10,
			'Season 2 is unreal — the production design alone is worth it.',
			pg_catalog.now() - interval '1 hour'
		),
		(
			demo_id,
			'tv',
			126308,
			jsonb_build_object(
				'id', 126308,
				'mediaType', 'tv',
				'title', 'Shogun',
				'year', '2024',
				'image', 'https://image.tmdb.org/t/p/w342/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/bwSmgmd90hCWwqOKQYTEraeOZhJ.jpg',
				'genre', 'Drama',
				'rating', '8.4'
			),
			'want_to_watch',
			null,
			'Everyone keeps telling me to start this.',
			pg_catalog.now() - interval '5 hours'
		),
		(
			demo_id,
			'movie',
			693134,
			jsonb_build_object(
				'id', 693134,
				'mediaType', 'movie',
				'title', 'Dune: Part Two',
				'year', '2024',
				'image', 'https://image.tmdb.org/t/p/w342/6izwz7rsy95ARzTR3poZ8H6c5pp.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/24Ov8wnusgnzXwjV1eDm0Lzo5da.jpg',
				'genre', 'Science Fiction',
				'rating', '8.1'
			),
			'watched',
			10,
			'Villeneuve at the top of his game. The sound design is a character of its own.',
			pg_catalog.now() - interval '1 day'
		),
		(
			demo_id,
			'tv',
			136315,
			jsonb_build_object(
				'id', 136315,
				'mediaType', 'tv',
				'title', 'The Bear',
				'year', '2022',
				'image', 'https://image.tmdb.org/t/p/w342/eKfVzzEazSIjJMrw9ADa2x8ksLz.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/aJtG4txtmiRHwAAqENQHZvBs6kY.jpg',
				'genre', 'Drama',
				'rating', '8.1'
			),
			'watching',
			8,
			'Stressful in the best way. Every episode feels like a short film.',
			pg_catalog.now() - interval '2 days'
		),
		(
			demo_id,
			'tv',
			83867,
			jsonb_build_object(
				'id', 83867,
				'mediaType', 'tv',
				'title', 'Andor',
				'year', '2022',
				'image', 'https://image.tmdb.org/t/p/w342/khZqmwHQicTYoS7Flreb9EddFZC.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/ajztm40qDPqMONaSJhQ2PaNe2Xd.jpg',
				'genre', 'Sci-Fi & Fantasy',
				'rating', '8.3'
			),
			'want_to_watch',
			null,
			'Next on the list after Severance.',
			pg_catalog.now() - interval '3 days'
		),
		(
			demo_id,
			'movie',
			329865,
			jsonb_build_object(
				'id', 329865,
				'mediaType', 'movie',
				'title', 'Arrival',
				'year', '2016',
				'image', 'https://image.tmdb.org/t/p/w342/pEzNVQfdzYDzVK0XqxERIw2x2se.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/8MUZz7oPXQftFTslZpRP3CVMOoq.jpg',
				'genre', 'Drama',
				'rating', '7.6'
			),
			'watched',
			10,
			'Quiet, devastating science fiction. A film I keep coming back to.',
			pg_catalog.now() - interval '5 days'
		),
		(
			demo_id,
			'movie',
			545611,
			jsonb_build_object(
				'id', 545611,
				'mediaType', 'movie',
				'title', 'Everything Everywhere All at Once',
				'year', '2022',
				'image', 'https://image.tmdb.org/t/p/w342/u68AjlvlutfEIcpmbYpKcdi09ut.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/fIwiFha3WPu5nHkBeMQ4GzEk0Hv.jpg',
				'genre', 'Action',
				'rating', '7.7'
			),
			'watched',
			8,
			'Chaotic, funny, and somehow deeply moving.',
			pg_catalog.now() - interval '8 days'
		),
		(
			demo_id,
			'movie',
			129,
			jsonb_build_object(
				'id', 129,
				'mediaType', 'movie',
				'title', 'Spirited Away',
				'year', '2001',
				'image', 'https://image.tmdb.org/t/p/w342/jUo8cNmU400WtZiJss45HNXlQ2e.jpg',
				'hoverImage', 'https://image.tmdb.org/t/p/w500/mSDsSDwaP3E7dEfUPWy4J0djt4O.jpg',
				'genre', 'Animation',
				'rating', '8.5'
			),
			'watched',
			10,
			'Comfort cinema. Still magical every time.',
			pg_catalog.now() - interval '12 days'
		);
end;
$$;

revoke all on function public.reset_demo_watchlist() from public, anon;
grant execute on function public.reset_demo_watchlist() to authenticated, service_role;
