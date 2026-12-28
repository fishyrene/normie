---
title: Keys and indexes
description: Choose the key of a table, keep values unique, and make lookups fast.
---

## Keys

Each model has one key. It's the field called `id`, and when you leave it out of a new row, the database picks the next number.

To use another field, mark it:

```blood
@derive(normie.Model)
@normie.Model(table: "countries")
struct Country {
    @normie.Model(key: true) code: str
    name: str
}
```

A key that isn't a whole number is never numbered, so `Country.New` always needs a `code`.

A key of several columns isn't supported. Give the table an `id`, and make the columns [unique together](#unique-together).

### Keys that come from somewhere else

When a number comes from another service, such as the id of a Discord server, say that it's `given`. Then you can't forget it, and the database never makes one up:

```blood
@derive(normie.Model)
@normie.Model(table: "guilds")
struct Guild {
    @normie.Model(given: true) id: i64
    name: str
}
```

## Unique

```blood
@derive(normie.Model)
@normie.Model(table: "accounts")
struct Account {
    id: i64
    @normie.Model(unique: true) email: str
}
```

A second row with the same `email` fails with `UniqueViolation`, and nothing is written. To do something else in that case, see [When the row may be there already](/queries/create/#when-the-row-may-be-there-already).

### Unique together

Two servers can both have a tag called `rules`, but one server can't have two:

```blood
@derive(normie.Model)
@normie.Model(table: "tags")
struct Tag {
    id: i64
    guild_id: i64
    @normie.Model(unique_with: "guild_id") name: str
}
```

For more fields, list them: `unique_with: "guild_id, channel_id"`.

## Indexes

An index makes finding and sorting by a column fast, and writing a little slower. Keys, foreign keys and unique columns have one already. For others, ask:

```blood
@derive(normie.Model)
@normie.Model(table: "events")
struct Event {
    id: i64
    @normie.Model(references: "users.id") user_id: i64
    @normie.Model(index: true) kind: str
    @normie.Model(index_with: "user_id") at: i64
}
```

- `index: true` on `kind` is for finding events of a kind.
- `index_with: "user_id"` on `at` is for finding the events of a user in the order of `at`. The fields you name come first in the index, and the one it stands on comes last.

normie names the indexes, such as `events_user_id_at_index`, and `normie migrate` makes and removes them.
