---
title: How migrations work
description: normie writes the SQL, you read it, and your program runs it.
sidebar:
  label: How they work
---

A migration is SQL that makes or changes tables. In normie it goes like this:

1. You change your models.
2. `normie migrate` writes the SQL that gets the tables there.
3. You read it, and change it if you like.
4. Your program runs it the next time it starts.

The command never opens your database. It compares the models with the last migration, so it works on a train, and it can't break anything that runs.

## The folder

Migrations are in `src/migrations`, or in `migrations` when your package has no `src`. Keep the whole folder in Git.

| File | What it is |
|---|---|
| `0001_start.blood` | One migration, with its SQL |
| `all.blood` | `MIGRATIONS`, the list of all of them in their order |
| `schema.json` | The tables after the last one. This is what your models are compared with |

A migration is plain Blood, with plain SQL in it:

```blood title="migrations/0002_change_posts_title.blood"
/// Written by normie. Change what you like until it ran somewhere that matters.
namespace blog

const M0002: normie.Migration = normie.Migration { version: 2, name: "change posts.title", up: """
ALTER TABLE "posts" RENAME COLUMN "title" TO "headline";
""" }
```

## Running them

Your program does it, where it opens the database:

```blood
let _ = normie.migrate(MIGRATIONS)?
```

- It runs what didn't run in this database before, and skips the rest. Call it each time the program starts.
- All of them work, or none does. When one fails, the tables are as they were.
- It returns how many it ran.
- A migration that changed after it ran fails with `MigrationMismatch`, and nothing happens.

:::caution
Use `normie.migrate`, and not `sql.migrate`. SQLite can't change most things about a column, so the table is made again and its rows are copied. With `sql.migrate`, rows of other tables that point at it would be deleted on the way.
:::

## There is no way back

Migrations only go forward. To undo one that ran, change the models back and write another. To get deleted rows back, you need a backup.

One that didn't run anywhere yet is easier: restore the folder with Git, and run `normie migrate` again.

## Next

- [Change your models](/migrations/change-models/): what `normie migrate` asks, and what it writes.
- [Write SQL yourself](/migrations/write-sql/), to fill a new column for example.
- [Deploy](/migrations/deploy/) a program with migrations.
