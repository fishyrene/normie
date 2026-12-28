---
title: SQLite and PostgreSQL
description: What is different between the two databases.
---

Your code is the same for both. Only opening the database differs, and the SQL in your migrations, which normie writes for the one that your package uses.

| | SQLite | PostgreSQL |
|---|---|---|
| What you need | Nothing, it's part of your program | A server |
| Dependency | `sql.sqlite` | `sql.pg` |
| Opening it | `sql.sqlite.Open("shop.db", .{})` | `sql.pg.Pooled(pool)` |
| Writing at the same time | One at a time, others wait | Many at once |
| `like`, `contains`, `starts_with` | Ignore the case of the letters A to Z | Care about the case |
| A sum that doesn't fit in an `i64` | Becomes an `f64` | Fails, and nothing is written |
| Changing a column | Often makes the table again | In place |

## Only on PostgreSQL

- **Numbers have sizes.** An `i64` is a `BIGINT`, an `i32` an `INTEGER` and an `i16` a `SMALLINT`. Unsigned ones take the next bigger type.
- **Other types** arrive as text. Use a `str`, and say how it's [`stored`](/schema/types/#dates-and-other-types).
- **Numbered keys.** Rows that you create with a key of your own don't move the database's count. The next key it picks may be taken then, and `create` fails with `UniqueViolation`. Use [`given`](/schema/keys-and-indexes/#keys-that-come-from-somewhere-else) for keys that always come from you.
- **Names** of tables and columns have 63 characters at most.
- **Starting together.** Several programs can call `normie.migrate` at once. One runs the migrations, and the others wait for it.

## Moving from one to the other

The migrations in your folder are for one database. To switch, change the dependencies in `package.blood`, move the `migrations` folder away, and run `normie migrate`. It starts over with a first migration for the new database.

That makes the tables and not what is in them. Moving the rows is up to you.
