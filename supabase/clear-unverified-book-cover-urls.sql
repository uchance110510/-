-- Run this in Supabase Dashboard -> SQL Editor if the ISBN Open Library
-- backfill was applied. It removes automatically guessed cover URLs so the UI
-- shows its title-based fallback instead of an image for a different book.
-- Add verified publisher, bookstore, or Supabase Storage URLs through the
-- administrator page for records that need a real cover image.

update public."Book"
set "coverImageUrl" = null,
    "updatedAt" = current_timestamp
where "coverImageUrl" like 'https://covers.openlibrary.org/b/isbn/%';
