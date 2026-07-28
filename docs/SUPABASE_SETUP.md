# Supabase Direct Setup

The web application now connects directly to Supabase Database and Supabase Auth.
It does not require the local Express server or `server/.env` to run.

## Configure the client

The root `.env` contains the project URL and publishable key. These values are
safe to expose to a browser; do not put the database password or service-role
key in this file.

## Load the catalog

To load the optional curated catalog into a Supabase project, open **SQL Editor**
and run the full contents of
[`server/prisma/seed-curated-catalog.sql`](../server/prisma/seed-curated-catalog.sql)
as one query. Do not run it when the existing catalog should remain unchanged.

## Correct existing cover URLs

Do not use generic ISBN cover providers as a permanent catalog source: an ISBN
may be incorrect or refer to a different edition. The client deliberately shows
an application fallback cover unless `Book.coverImageUrl` contains a verified
publisher, bookstore, or Supabase Storage URL for that exact record.

If the earlier Open Library ISBN backfill was applied, run
[`supabase/clear-unverified-book-cover-urls.sql`](../supabase/clear-unverified-book-cover-urls.sql)
in SQL Editor. It removes those potentially incorrect generated URLs.

## Enable database access rules

After loading the catalog, run the entire
[`supabase/direct-client-policies.sql`](../supabase/direct-client-policies.sql)
file in SQL Editor. It lets signed-in users read the catalog and limits catalog
edits to the configured administrator email. Change that email in the file before
running it if another account should administer the catalog.

For a new Supabase project, run the Prisma migrations through a trusted server
or apply the schema through the Supabase SQL Editor before running the catalog
script. The browser publishable key cannot create database tables.
