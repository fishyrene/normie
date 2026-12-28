---
title: Models
description: A model is a struct for a table. This is how to write one, and what you get from it.
---

A model is a struct for a table:

```blood title="models.blood"
@derive(normie.Model)
@normie.Model(table: "users")
struct User {
    id: i64
    name: str
    bio: Option<str>
    active: bool = true
}
```

`@derive(normie.Model)` makes it a model, and `table` is what it's called in the database. Each field is a column, and there's nothing else to register: `normie migrate` finds it by itself.

| In the struct | In the table |
|---|---|
| `id: i64` | The key. The database numbers the rows |
| `name: str` | A text that's always there |
| `bio: Option<str>` | A text that can be empty, which is `NULL` in SQL |
| `active: bool = true` | What a new row gets when you leave it out |

## Attributes

What a type can't say goes in `@normie.Model(...)` on the field:

```blood
@derive(normie.Model)
@normie.Model(table: "accounts")
struct Account {
    id: i64
    @normie.Model(unique: true) email: str
    @normie.Model(column: "displayName") name: str
    @normie.Model(default: "CURRENT_TIMESTAMP") created_at: str
}
```

- `unique: true`: no two rows have the same.
- `column`: the column's name, when it isn't the field's.
- `default`: what the database puts in when you leave the column out, as SQL. For a plain value, write it on the field, like `active` above.

[All attributes](/reference/attributes/) are in the reference.

## What you get

Blood writes these each time it compiles. There's nothing to generate, and nothing to keep up to date.

| | |
|---|---|
| `User` | A row. `normie.find<User>()` reads whole ones |
| `User.New` | A new row, for `User.create(...)`. You can leave out keys, defaults and `Option`s |
| `User.c()` | The columns, for filters and sorting: `User.c().name.eq("Ada")` |
| `User.model` | The table, for [shapes](/queries/shapes/): `@normie.Shape(of: User.model)` |

## Change a model

Change the struct, and run `normie migrate`. It writes the SQL that gets the tables there, and asks when it can't know something, such as whether a column is new or was only renamed. See [Change your models](/migrations/change-models/).

## The models in these docs

The examples on the next pages use these three, unless they show others:

```blood title="models.blood"
@derive(normie.Model)
@normie.Model(table: "users")
struct User {
    id: i64
    name: str
    bio: Option<str>
}

@derive(normie.Model)
@normie.Model(table: "posts")
struct Post {
    id: i64
    @normie.Model(references: "users.id", back: "posts") author_id: i64
    title: str
    views: i64 = 0
}

@derive(normie.Model)
@normie.Model(table: "comments")
struct Comment {
    id: i64
    @normie.Model(references: "posts.id", back: "comments") post_id: i64
    @normie.Model(references: "users.id") author_id: i64
    body: str
}
```
