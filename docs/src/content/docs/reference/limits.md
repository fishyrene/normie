---
title: Limits
description: What normie doesn't do yet, and what to do in the meantime.
---

| It can't | Do this for now |
|---|---|
| Filter, sort or limit the relations in a shape | [Read them with a `find`](/guides/recipes/#the-last-few-related-rows) of their own |
| Have a key of several columns | Give the table an `id`, and use [`unique_with`](/schema/keys-and-indexes/#unique-together) |
| Contain a shape in itself | [A struct for each level](/schema/relations/#a-table-that-points-at-itself) |
| Sum or group | [Raw SQL](/queries/raw-sql/#a-whole-query) |
| Undo a migration | Write another one, or restore a backup |
| Keep triggers, views and `CHECK`s in models | [Write them into a migration](/migrations/write-sql/) |
| Use another database than SQLite and PostgreSQL | |

## Good to know

- A `find` is one query, and one more for each relation in the shape. A relation takes another query for every 4000 different keys.
- They are separate queries, so another writer can get in between. Where that matters, use a [transaction](/queries/transactions/).
- SQLite turns a sum that doesn't fit in an `i64` into an `f64`. Where numbers may get that far, filter with `le` first.
- normie is written for Blood 0.0.26. Blood has no backward compatibility before 1.0, so a newer Blood may need a newer normie.
