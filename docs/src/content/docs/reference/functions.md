---
title: Functions
description: Every function in normie, on one page.
---

Those that touch the database need `sql.Db` and can fail with [`sql.Error`](/reference/errors/). `Post` stands for any model here, and `S` for a shape or a model.

## Reading

| Call | Result |
|---|---|
| `normie.get<S, K>(key)` | `Option<S>`: the row with this key, of type `K` |
| `normie.find<S>()` | A query, still to be run |

On a query:

| Call | Result |
|---|---|
| `.filter(q)` | Only rows that pass `q` and every other filter |
| `.order(q)` | Sorts by `q`, after the orders already given |
| `.limit(n)`, `.offset(n)` | At most `n` rows, after skipping `n` |
| `.all()` | `Vec<S>`: every row |
| `.first()` | `Option<S>`: the first row |
| `.one()` | `S`: the only row. Fails with `NotFound` for none and `Decode` for more |
| `.count()` | `u64`: how many pass the filters, whatever the limit and offset |

## Creating

| Call | Result |
|---|---|
| `Post.create(new)` | A new row, still to be created |
| `.run()` | `Post`: the row, with everything the database filled in |
| `.or_update(unique, [changes]).run()` | `Post`: the new row, or the changed one that was there |
| `.unless_taken(unique).run()` | `Option<Post>`: the new row, or `None` |
| `normie.create_many([news])` | `u64`: how many. All of them are created or none |

`unique` is a column, or several with `c.guild_id.with(c.name)`.

## Updating and deleting

| Call | Result |
|---|---|
| `normie.update<S>(q)` | Changes to the rows that pass `q`, still to be made |
| `normie.delete<Post>(q)` | Rows to delete, still there |
| `.filter(q)` | Only rows that pass `q` as well |
| `.set(change)` | One more change, for `update` |
| `.run()` | `u64`: how many rows |
| `.all()` | `Vec`: the rows, in no particular order |
| `.one()` | The only row. Otherwise it fails, and nothing is written |

## Columns

`Post.c()` has them all.

| Call | Makes |
|---|---|
| `eq`, `ne`, `lt`, `le`, `gt`, `ge` | A filter that compares with a value |
| `one_of(xs)` | A filter for any of a list |
| `is_null()`, `is_not_null()` | A filter for empty cells, or for the others |
| `like(s)`, `contains(s)`, `starts_with(s)` | A filter for text |
| `linked(other, q)`, `unlinked(other, q)` | A filter by [related rows](/queries/filter/#by-related-rows) |
| `asc()`, `desc()` | An order |
| `to(x)`, `to_option(x)`, `to_null()` | A change to a value, or to nothing |
| `add(n)`, `sub(n)` | A change to a number, from what it is |
| `to_sql(q)` | A change to what the database makes of `q` |
| `with(other)` | Columns that are unique together |

`normie.any()` is the filter that everything passes.

## Migrations

| Call | Result |
|---|---|
| `normie.migrate(MIGRATIONS)` | `u64`: how many migrations it ran |
