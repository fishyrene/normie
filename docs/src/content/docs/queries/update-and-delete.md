---
title: Update and delete
description: Change and delete the rows that pass a filter, and get them back.
---

## Update

Say which rows, then what to set:

```blood
let p = Post.c()
let changed = normie.update<Post>(p.id.eq(5)).set(p.title.to("New title")).run()?
```

`changed` is how many rows passed the filter. The filter comes first, so you can't forget it. For every row there is, say so with `normie.any()`:

```blood
let all = normie.update<Post>(normie.any()).set(Post.c().views.to(0)).run()?
```

### Changes

| Change | Makes the column |
|---|---|
| `to(x)` | `x` |
| `to_option(x)` | `x`, or empty for `None` |
| `to_null()` | empty |
| `add(n)`, `sub(n)` | that much more or less than it is |
| `to_sql(q)` | what the database makes of some SQL |

Use `add` to count things. The database does the sum, so two visits at the same moment both count:

```blood
fn visit(post_id: i64) needs { sql.Db } fails { sql.Error } {
    let p = Post.c()
    let _ = normie.update<Post>(p.id.eq(post_id)).set(p.views.add(1)).run()?
}
```

Several changes are several `set`s:

```blood
let p = Post.c()
let n = normie.update<Post>(p.author_id.eq(1))
    .set(p.views.to(0))
    .set(p.title.to_sql(sql"upper(${p.title})"))
    .run()?
```

## Delete

```blood
let p = Post.c()
let gone = normie.delete<Post>(p.author_id.eq(1)).filter(p.views.lt(10)).run()?
```

As with `find`, more filters must all pass.

When other rows point at one of these, it fails with `ForeignKeyViolation` and nothing is deleted, unless the model says [what happens to them](/schema/relations/#when-the-other-row-is-deleted).

## Get the rows back

Both end in one of these:

| Ending | Result |
|---|---|
| `.run()` | How many rows |
| `.all()` | The rows, in no particular order: changed ones as they are now, deleted ones as they were |
| `.one()` | The only row. With none it fails with `NotFound`, with more it fails with `Decode`, and either way nothing is written |

```blood
let deleted = normie.delete<Post>(Post.c().id.eq(5)).one()?
std.sys.Stdio.eprintln("Deleted ${deleted.title}")
```

`update` takes a [shape](/queries/shapes/) too, to get the changed rows with their relations:

```blood
let p = Post.c()
let article = normie.update<Article>(p.id.eq(5)).set(p.views.add(1)).one()?
```

## Only if

Put a condition in the filter, and the database checks it and makes the change in one step:

```blood
fn pay(user: i64, price: i64) -> bool needs { sql.Db } fails { sql.Error } {
    let c = Purse.c()
    let paid = normie.update<Purse>(c.user_id.eq(user))
        .filter(c.coins.ge(price))
        .set(c.coins.sub(price))
        .run()?
    paid == 1
}
```

It's `true` when they had enough coins, and they paid. Nobody can spend the same coins twice, even from two programs at once. Reading the coins first and writing them after couldn't promise that.
