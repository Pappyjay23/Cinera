-- Expand personal ratings from the original 1–5 star scale to a 1–10 scale.
-- Existing ratings are doubled once (5 -> 10, 4 -> 8) before tightening the check.

alter table public.watchlist_items
	drop constraint if exists watchlist_items_user_rating_check;

update public.watchlist_items
set user_rating = user_rating * 2
where user_rating is not null;

alter table public.watchlist_items
	add constraint watchlist_items_user_rating_check
	check (user_rating is null or user_rating between 1 and 10);
