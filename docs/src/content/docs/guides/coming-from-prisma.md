---
title: Coming from Prisma
description: What the things you know from Prisma are called in normie.
---

The idea is close: you describe your tables once, and get queries with types and migrations from that. What's different is that all of it is Blood. There's no schema file in another language, and no client to generate.

| Prisma | normie |
|---|---|
| `schema.prisma` | [Structs](/schema/models/) with `@derive(normie.Model)` |
| `@id`, `@unique`, `@default` | [Attributes](/reference/attributes/) on a field, or a plain `= 0` |
| `@@unique([a, b])`, `@@index([a, b])` | `unique_with`, `index_with` |
| `@relation(...)` | [`references` and `back`](/schema/relations/) |
| `prisma generate` | Nothing. Blood does it each time it compiles |
| `prisma migrate dev` | `normie migrate`, which only writes the file |
| `prisma migrate deploy` | `normie.migrate(MIGRATIONS)?` in your program |
| `prisma migrate status` | `normie status` |
| `prisma db pull` | [`normie adopt` and `normie generate`](/quickstart/existing-database/) |
| `new PrismaClient()` | `provide { sql.sqlite.Open(...) }` or `provide { sql.pg.Pooled(...) }` |

## Queries

| Prisma | normie |
|---|---|
| `post.findMany()` | `normie.find<Post>().all()?` |
| `post.findFirst()` | `normie.find<Post>().first()?` |
| `post.findUnique({ where: { id: 5 } })` | `normie.get<Post, i64>(5)?` |
| `where: { views: { gte: 100 } }` | `.filter(Post.c().views.ge(100))` |
| `where: { posts: { some: { ... } } }` | `.filter(User.c().id.linked(Post.c().author_id, ...))` |
| `orderBy: { views: 'desc' }` | `.order(Post.c().views.desc())` |
| `take: 10, skip: 20` | `.limit(10).offset(20)` |
| `post.count()` | `normie.find<Post>().count()?` |
| `post.create({ data })` | `Post.create(Post.New { ... }).run()?` |
| `post.createMany({ data })` | `normie.create_many([...])?` |
| `post.update({ where, data })` | `normie.update<Post>(...).set(...).one()?` |
| `{ views: { increment: 1 } }` | `.set(Post.c().views.add(1))` |
| `post.upsert(...)` | `Post.create(...).or_update(...).run()?` |
| `post.delete({ where })` | `normie.delete<Post>(...).one()?` |
| `$transaction(...)` | [`sql.tx_write`](/queries/transactions/) |
| `$queryRaw` | [`sql"..."`](/queries/raw-sql/) |

## `select` and `include`

In Prisma you say what to load in each query. In normie you write it down as a struct, and the query uses that:

```ts title="Prisma"
const posts = await prisma.post.findMany({
  select: { title: true, author: { select: { name: true } } },
})
```

```blood title="normie"
@derive(normie.Shape)
@normie.Shape(of: Post.model)
struct Article { title: str, author: Byline }

@derive(normie.Shape)
@normie.Shape(of: User.model)
struct Byline { name: str }

fn posts() -> Vec<Article> needs { sql.Db } fails { sql.Error } {
    normie.find<Article>().all()?
}
```

It's a few more lines. In return the result has a name, so a function can take an `Article` or return one.

## What isn't there

- `include` with a `where` or a `take`. A shape loads all related rows, so [ask for those separately](/guides/recipes/#the-last-few-related-rows).
- Creating rows together with their relations. Create them one after the other, in a [transaction](/queries/transactions/).
- Keys of several columns.
- Other databases than SQLite and PostgreSQL.
- Something like Prisma Studio. Any viewer for SQLite or PostgreSQL works.
