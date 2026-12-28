---
title: Raw SQL
description: Write a query yourself where normie has no words for it.
---

normie runs on Blood's own `sql` package, and you can always use that directly. Values that you put in with `$` never become part of the SQL text, so nobody can break out of it.

## In a filter

Anything that makes a condition works as a filter. Columns keep their names:

```blood
let longest: i64 = 20
let short = normie.find<Post>()
    .filter(sql"length(${Post.c().title}) <= $longest")
    .all()?
```

## In a change

```blood
let p = Post.c()
let n = normie.update<Post>(p.id.eq(5))
    .set(p.title.to_sql(sql"trim(${p.title})"))
    .run()?
```

## A whole query

`scalar` is for a single value:

```blood
let views = sql"SELECT coalesce(sum(${Post.c().views}), 0) FROM posts".scalar<i64>()?
```

For rows, derive `sql.Row` on a struct with their columns, in the order of the query:

```blood
@derive(sql.Row)
struct Score { name: str, posts: i64 }

fn scores() -> Vec<Score> needs { sql.Db } fails { sql.Error } {
    sql"""
SELECT users.name AS name, count(posts.id) AS posts
FROM users LEFT JOIN posts ON posts.author_id = users.id
GROUP BY users.id, users.name
ORDER BY posts DESC, name
""".query_as<Score>()?
}
```

And `exec` is for a statement that returns nothing. It says how many rows it touched:

```blood
let n = sql"UPDATE posts SET views = 0 WHERE views < ${0i64}".exec()?
```

normie checks none of this against your models. A name that's wrong fails when it runs, so have a [test](/guides/testing/) for each query that you write by hand.
