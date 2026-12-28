---
title: Read rows
description: Find many rows, one row or none, count them, and go through them in pages.
---

Every read starts with `normie.find`, and with what you want to read. A model reads whole rows:

```blood
let posts = normie.find<Post>().all()?
```

To read only some columns, or related rows too, use a [shape](/queries/shapes/) in place of `Post`.

## How many you want

| Call | Result |
|---|---|
| `.all()` | Every row, as a `Vec` |
| `.first()` | The first row, as an `Option` |
| `.one()` | The only row. Fails with `NotFound` when there is none, and with `Decode` when there are more |
| `.count()` | How many there are, as a number |

Nothing happens before you call one of these.

```blood
let latest = normie.find<Post>().order(Post.c().id.desc()).first()?
if latest is .Some(post) { std.sys.Stdio.eprintln("${post.title}") }
```

## By its key

```blood
let post = normie.get<Post, i64>(5)?
```

This is an `Option`, as there may be no such post. `i64` is the type of the key.

## Some of them

`filter` takes a condition. Several filters must all pass:

```blood
let popular = normie.find<Post>()
    .filter(Post.c().author_id.eq(1))
    .filter(Post.c().views.ge(100))
    .all()?
```

[Filter and sort](/queries/filter/) has all of them.

## In order

```blood
let p = Post.c()
let sorted = normie.find<Post>().order(p.views.desc()).order(p.title.asc()).all()?
```

The first `order` counts most. Rows that are still equal come in the order of their keys, so the result is the same each time.

## In pages

```blood
fn posts_on(page: u64) -> (Vec<Post>, u64) needs { sql.Db } fails { sql.Error } {
    let all = normie.find<Post>()
        .filter(Post.c().views.gt(0))
        .order(Post.c().id.desc())
        .limit(20)
        .offset(page * 20)
    (all.all()?, all.count()?)
}
```

`count` leaves out the limit and the offset, so this gives one page and the total for "page 3 of 12".

With many rows, a large offset gets slow, as the database still walks over what it skips. Then go on from the last key you showed:

```blood
fn older_than(last: i64) -> Vec<Post> needs { sql.Db } fails { sql.Error } {
    let p = Post.c()
    normie.find<Post>().filter(p.id.lt(last)).order(p.id.desc()).limit(20).all()?
}
```

## In a function

A function that reads says so in its signature:

```blood
fn front_page() -> Vec<Post> needs { sql.Db } fails { sql.Error } {
    normie.find<Post>().order(Post.c().views.desc()).limit(10).all()?
}
```

`needs { sql.Db }` means that somebody has to provide a database, and `fails { sql.Error }` that the question can go wrong. Nothing in here says which database it is. That's also why you can [test it](/guides/testing/) with one in memory.
