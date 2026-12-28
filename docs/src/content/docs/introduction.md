---
title: What is normie?
description: An ORM for Blood where tables are structs, and so is everything you read from them.
---

normie is an ORM for [Blood](https://github.com/anomalyco/blood). You describe a table with a struct, and you describe what you want to read from it with a struct too. That's most of it.

```blood
@derive(normie.Model)
@normie.Model(table: "posts")
struct Post {
    id: i64
    @normie.Model(references: "users.id", back: "posts") author_id: i64
    title: str
    views: i64 = 0
}

@derive(normie.Shape)
@normie.Shape(of: Post.model)
struct Article {
    title: str
    author: Byline
}
```

`Post` is a table. `Article` is a title and an author, and this reads ten of them:

```blood
let page = normie.find<Article>().order(Post.c().views.desc()).limit(10).all()?
```

## What it does for you

- **Models.** A struct for each table. There's no schema file in a language of its own, and no client to generate.
- **Shapes.** A struct for each thing you read. What isn't in the struct isn't loaded, so you can't forget to load it either.
- **Migrations.** `normie migrate` compares your models with the last migration, and writes the SQL for the next one. You read it, and your program runs it.
- **Two databases.** SQLite and PostgreSQL, with the same code.

The compiler checks all of this. A shape that doesn't fit its table, a filter with the wrong type or a new row without its title doesn't compile.

## Before you use it

:::caution[Not for production yet]
Blood is pre-alpha and changes often, and its cryptography and TLS are unaudited. normie is as young as that. Try it, build something small with it, and keep backups.
:::

These docs are for normie 0.3.0 and Blood 0.0.26.

## Where to start

- [Quickstart with SQLite](/quickstart/sqlite/): a new program with a database in a file. Start here if you're only looking around, as there's no server to set up.
- [Quickstart with PostgreSQL](/quickstart/postgresql/): the same program with a PostgreSQL server.
- [Add normie to a package](/quickstart/add-to-a-package/): you have a Blood program already.
- [Start from an existing database](/quickstart/existing-database/): the tables are there, and you want models for them.
- [Coming from Prisma](/guides/coming-from-prisma/): what the things you know are called here.
