---
title: Filter and sort
description: Every condition for a filter, how to combine them, and how to filter by related rows.
---

`Post.c()` has the columns of a table, each with its type. They make the conditions for `filter`, `update` and `delete`:

```blood
let p = Post.c()
let found = normie.find<Post>()
    .filter(p.title.contains("Blood"))
    .filter(p.views.gt(10))
    .all()?
```

The types have to match. `p.title.eq(5)` doesn't compile:

```text
type_mismatch: expected `str`, found `u64`
```

## Conditions

| Condition | Passes when the column |
|---|---|
| `eq(x)`, `ne(x)` | is `x`, or is something else |
| `lt(x)`, `le(x)`, `gt(x)`, `ge(x)` | is less, at most, more, or at least `x` |
| `one_of(xs)` | is one of a list. Nothing is one of an empty list |
| `is_null()`, `is_not_null()` | is empty, or isn't |

For text there are also:

| Condition | Passes when the text |
|---|---|
| `contains(s)` | has `s` somewhere in it |
| `starts_with(s)` | begins with `s` |
| `like(s)` | fits a pattern, where `%` is any text and `_` any character |

:::note
On SQLite these three ignore upper and lower case for the letters A to Z. On PostgreSQL they don't.
:::

An empty cell is neither equal to `x` nor different from it. `ne("Ada")` leaves out rows where the column is empty, so add `is_null()` when you want those too.

## And, or

Several filters must all pass. For either one, use `sql.or_all`:

```blood
let u = User.c()
let some = normie.find<User>()
    .filter(sql.or_all([u.name.eq("Ada"), u.bio.is_null()]))
    .all()?
```

`sql.and_all` is for a group inside of that.

## Filters that may not be there

A filter is a value, so you can add it only when there's something to look for:

```blood
fn search(text: Option<str>, author: Option<i64>) -> Vec<Post>
    needs { sql.Db } fails { sql.Error } {
    let query = normie.find<Post>().order(Post.c().id.desc()).limit(20)
    if text is .Some(t) { query = query.filter(Post.c().title.contains(t)) }
    if author is .Some(id) { query = query.filter(Post.c().author_id.eq(id)) }
    query.all()?
}
```

## By related rows

`linked` looks at the other side of a relation, and `unlinked` is for rows that have no such thing there:

```blood
// People who wrote about Blood
let writers = normie.find<User>()
    .filter(User.c().id.linked(Post.c().author_id, Post.c().title.contains("Blood")))
    .all()?

// People who wrote nothing
let readers = normie.find<User>()
    .filter(User.c().id.unlinked(Post.c().author_id, normie.any()))
    .all()?

// Posts by Ada
let hers = normie.find<Post>()
    .filter(Post.c().author_id.linked(User.c().id, User.c().name.eq("Ada")))
    .all()?
```

First comes the column here, then the one there that it matches, and then what has to be true there. `normie.any()` is the filter that everything passes.

## Sort

```blood
let p = Post.c()
let top = normie.find<Post>().order(p.views.desc()).order(p.title.asc()).all()?
```

Empty cells come last, both with `asc` and with `desc`.

## Anything else

A filter is a plain `sql.Query`, so you can write one yourself. Values that you put in with `$` are still sent safely, apart from the SQL:

```blood
let n: i64 = 2
let even = normie.find<Post>().filter(sql"${Post.c().views} % $n = 0").all()?
```

[Raw SQL](/queries/raw-sql/) has more about that.
