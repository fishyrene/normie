---
title: Change your models
description: Add, rename and remove columns and tables, and answer what normie asks.
---

Change the struct, then run `normie migrate`. This page does it a few times with the blog from the quickstart.

## Add a column

Add a field to `Post`:

```blood title="models.blood" ins={7}
@derive(normie.Model)
@normie.Model(table: "posts")
struct Post {
    id: i64
    @normie.Model(references: "users.id", back: "posts") author_id: i64
    title: str
    slug: str
    views: i64 = 0
}
```

You can name the migration. Without a name, normie finds one:

```sh
normie migrate add slugs
```

There are posts already, and `slug` can't be empty. So it asks what they get:

```text
Looking at the models of blog...
posts.slug is new and can't be empty. What do the rows get that are there already?
  Type it as SQL, such as 0, '' or lower(title)
```

Type `lower(title)`, and every post gets its own title in small letters. It says what it wrote:

```text
  + posts.slug

Wrote migrations/0002_add_slugs.blood. Read it before your program runs it: after that it can't change any more.
```

It doesn't ask when the field is an `Option` or has a default, because then it knows.

## Rename a column

Change `title` to `headline`. From the outside, a column went and another one came, so it asks:

```text
posts.headline is new. Did it have another name before?
  1  No, it's new. The old one goes, with what is in it
  2  Yes, it was title
```

Type `2`, and the titles stay:

```sql
ALTER TABLE "posts" RENAME COLUMN "title" TO "headline";
```

It asks the same about tables. To call a field something else in Blood and leave the database alone, you need no migration: write `@normie.Model(column: "title")` on it.

## Remove something

Delete the field or the struct, and run the command. A line with a `-` says what goes:

```text
  - posts.views, and what is in it
```

:::danger
What is deleted is gone when the migration runs. A comment in the SQL marks each place where that happens.
:::

## See what changed

`normie status` says what `normie migrate` would do, and writes nothing:

```sh
normie status
```

```text
The models changed since the last migration:

  - posts.title, and what is in it
  + posts.headline

`normie migrate` writes the next one.
```

It doesn't ask anything, so a new name looks like one column that goes and one that comes. It exits with 1 when there are changes, which is handy [in CI](/migrations/deploy/#in-ci).

## Two branches with a migration each

After a merge, there may be two migrations with the same number, and a conflict in `schema.json`. To fix that:

1. Take the side of `schema.json` that is on your main branch.
2. Delete the migration that isn't on your main branch yet, and take it out of `all.blood`.
3. Run `normie migrate` again. It writes that change anew, after the other one.

## When the command stops

The command asks `blood` what your models say, so `blood` has to be in your `PATH`. Mistakes inside your functions don't matter to it, but it stops at broken syntax and at names that mean nothing. `blood check` shows where they are.
