---
title: Shapes
description: A shape is a struct that says what to read. Its fields are columns, or rows from related tables.
---

A shape is a struct with the fields that you want:

```blood
@derive(normie.Shape)
@normie.Shape(of: Post.model)
struct Article {
    title: str
    author: Byline
    comments: Vec<Remark>
}

@derive(normie.Shape)
@normie.Shape(of: User.model)
struct Byline { name: str, bio: Option<str> }

@derive(normie.Shape)
@normie.Shape(of: Comment.model)
struct Remark { body: str, author: Byline }
```

`of` is the table it's about. Then ask for it:

```blood
let page = normie.find<Article>().order(Post.c().views.desc()).limit(10).all()?
for post in page {
    std.sys.Stdio.eprintln("${post.title}, by ${post.author.name}")
}
```

Filters and sorting use the columns of the model, also those that aren't in the shape.

## Columns

A field with the name and the type of a column reads that column. `bio` is an `Option<str>` in the model, so it's one here.

To give it another name, say where it's from:

```blood
@derive(normie.Shape)
@normie.Shape(of: Post.model)
struct Card { @normie.Shape(from: "title") heading: str }
```

## Relations

A field whose type is another shape reads a [relation](/schema/relations/). Its type says how many rows there are:

| Type | For |
|---|---|
| `Byline` | A foreign key that's always set |
| `Option<Byline>` | A foreign key that can be empty, or a `unique` one that points here |
| `Vec<Remark>` | Rows that point here |

A model is a shape too, with all of its columns. So `author: User` reads the whole user.

A relation that isn't in the struct isn't loaded, and there's nothing to load later. `post.comments` on a shape without comments doesn't compile.

## What it costs

A `find` is one query, and one more for each relation in the shape. The number of rows doesn't matter: ten articles and a thousand both take four queries here, for posts, their authors, their comments, and the authors of those.

For very many rows it's a few more: a relation takes another query for every 4000 different keys.

## When a shape doesn't fit

Then it doesn't compile, and `blood check` says why. With `bio: str` in place of `Option<str>`:

```text
assertion_failed: bio: users.bio is Option<str>, not str
```

And with a column that isn't there:

```text
assertion_failed: email: users has no email
```

## What a shape can't do

- Related rows come in the order of their keys, all of them. A shape can't filter, sort or limit its relations yet. For the last three comments, use a `find` of their own.
- A shape can't contain itself. For a tree, [write a struct for each level](/schema/relations/#a-table-that-points-at-itself).
- The queries run one after the other, so somebody may write in between. Where that matters, read in a [transaction](/queries/transactions/).
