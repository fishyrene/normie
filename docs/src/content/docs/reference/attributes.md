---
title: Attributes
description: Everything that @normie.Model and @normie.Shape take.
---

## `@normie.Model`

`table` goes above the struct, and every model needs it:

```blood
@derive(normie.Model)
@normie.Model(table: "posts")
struct Post {
    id: i64
    @normie.Model(references: "users.id", back: "posts") author_id: i64
    title: str
    views: i64 = 0
}
```

The rest goes on a field.

| Attribute | Meaning |
|---|---|
| `column: "viewCount"` | The column's name, when it isn't the field's |
| `key: true` | The primary key, when it isn't the field called `id` |
| `given: true` | You always give this key yourself. Otherwise the database picks a whole number when you leave it out |
| `unique: true` | No two rows share this value |
| `unique_with: "guild_id"` | No two rows share this value and that of the other field. For more fields: `"guild_id, name"` |
| `index: true` | Finding and sorting by it is fast. Keys, foreign keys and unique columns have that already |
| `index_with: "guild_id"` | The same for finding by the other field and this one together. It takes several fields, too |
| `default: "CURRENT_TIMESTAMP"` | What the database puts in when you leave the column out, as SQL. A plain value goes on the field: `views: i64 = 0` |
| `references: "users.id"` | A foreign key: the other table and its key |
| `name: "author"` | What to call the row it points at. `author_id` is `author` by itself |
| `back: "posts"` | What the other table calls the rows that point at it |
| `on_delete: "cascade"` | Deleting the row it points at deletes this one too. `"set null"` empties the column instead. Without either, a row that something points at can't be deleted |
| `stored: "TEXT"` | The column's type in the database, for a type normie doesn't know |

`name`, `back` and `on_delete` only work together with `references`.

## `@normie.Shape`

`of` goes above the struct, and every shape needs it:

```blood
@derive(normie.Shape)
@normie.Shape(of: Post.model)
struct Card {
    @normie.Shape(from: "title") heading: str
    author: User
}
```

| Attribute | Where | Meaning |
|---|---|---|
| `of: Post.model` | Above the struct | The model that it's a shape of |
| `from: "title"` | On a field | The column or relation to read, when the field has another name |
