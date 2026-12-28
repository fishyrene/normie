---
title: Write SQL yourself
description: Change a migration that normie wrote, or add one of your own.
---

## Change what normie wrote

It's your file. Until it ran somewhere that matters, change the SQL as you like. For example, `lower(title)` leaves the spaces in a slug. Here is a better way to fill the column, in the line that copies the rows (it's on two lines here):

```diff lang="sql" title="migrations/0002_add_slugs.blood"
 INSERT INTO "normie_new_posts" ("id", "author_id", "title", "slug", "views")
-SELECT "id", "author_id", "title", lower(title), "views" FROM "posts";
+SELECT "id", "author_id", "title", lower(replace(title, ' ', '-')), "views" FROM "posts";
```

normie compares your models with `schema.json`, and not with this SQL. So the tables have to end up as your models say, in whatever way you get there.

:::caution
A migration that changed after it ran fails with `MigrationMismatch`, on every database where it ran before. Write another one instead.
:::

## Add one of your own

For something that isn't in the models, such as tidying up data, add a file next to the others with the next number:

```blood title="migrations/0003_tidy_names.blood"
namespace blog

const M0003: normie.Migration = normie.Migration { version: 3, name: "tidy names", up: """
UPDATE "users" SET "name" = trim("name");
""" }
```

Then add it to the list:

```blood title="migrations/all.blood"
const MIGRATIONS: [normie.Migration; 3] = [M0001, M0002, M0003]
```

For PostgreSQL, a migration also says `database: .Postgres`, as the ones that normie writes do. Without it, it's for SQLite, and `normie.migrate` fails with `Usage`.

The next `normie migrate` goes on after yours.

## SQLite makes tables again

SQLite can't change most things about a column in place. Then normie makes a new table, copies the rows, and gives it the old name:

```sql
-- SQLite can't change this in place, so the table is made again and its rows are copied.
CREATE TABLE "normie_new_posts" (
    "id" INTEGER PRIMARY KEY,
    "author_id" INTEGER NOT NULL REFERENCES "users"("id"),
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "views" INTEGER NOT NULL DEFAULT 0
);
INSERT INTO "normie_new_posts" ("id", "author_id", "title", "slug", "views") SELECT "id", "author_id", "title", lower(title), "views" FROM "posts";
DROP TABLE "posts";
ALTER TABLE "normie_new_posts" RENAME TO "posts";
CREATE INDEX "posts_author_id_index" ON "posts"("author_id");
```

That's fine, and rows that point at the table stay. But what normie doesn't know about goes with the old table. If you made a trigger or a `CHECK` on it, write it into this migration again. A view on the table stops the migration: put `DROP VIEW` at its start, and make the view again at its end.
