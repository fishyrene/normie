# normie

An ORM for [Blood](https://github.com/anomalyco/blood), somewhere between Drizzle and Prisma: tables are structs, and so is everything you read from them and write to them. It runs on Blood's own `sql` package.

Made with Blood 0.0.21. It reads and writes so far; migrations come next.

## Tables

```blood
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
```

`table` goes above the struct. On a field you can write:

| Attribute | Meaning |
|---|---|
| `column: "viewCount"` | The column's name, when it isn't the field's |
| `key: true` | The primary key, when it isn't the field called `id` |
| `unique: true` | No two rows share this value |
| `given: true` | You always give this key yourself, such as an id from Discord. Otherwise the database picks a whole number when you leave it out |
| `default: "CURRENT_TIMESTAMP"` | What the database puts in when you leave the column out, as SQL. A plain value goes on the field: `views: i64 = 0` |
| `references: "users.id"` | A foreign key: the other table and its key |
| `name: "author"` | What to call the row it points at. `author_id` is `author` by itself |
| `back: "posts"` | What the other table calls the rows that point at it |

An `Option` is a column that can be `NULL`. A type of your own works once it has `sql.FromVal` and `sql.ToVal`.

normie doesn't create the tables yet. Use `sql.migrate`, as [the example](examples/blog/models.blood) does.

## Reading

Write down what you want, and ask for it:

```blood
@derive(normie.Shape)
@normie.Shape(of: Post.model)
struct Article {
    title: str
    author: Byline
    comments: Vec<Remark>
}

let page = normie.find<Article>()
    .filter(Post.c().title.contains("Blood"))
    .order(Post.c().views.desc())
    .limit(10)
    .all()?
```

A field is a column of the model, or a relation when its type is another shape:

| Type | For |
|---|---|
| `Byline` | A foreign key that is always set |
| `Option<Byline>` | A foreign key that can be `NULL`, or a `unique` one that points here |
| `Vec<Remark>` | Rows that point here |

`@normie.Shape(from: "title")` on a field reads something under another name. A model is a shape too, with all of its columns, so `normie.find<Post>()` and `author: User` work.

A shape that doesn't fit its model doesn't compile, and `blood check` says why:

```
assertion_failed: bio: users.bio is Option<str>, not str
```

A relation you didn't ask for isn't in the struct, so there is nothing to forget to load.

### Running it

| Call | Result |
|---|---|
| `find<S>()...all()` | Every row |
| `.first()` | The first row, as an `Option` |
| `.one()` | The only row. Fails with `NotFound` for none and `Decode` for more |
| `.count()` | How many pass the filters, whatever the limit and offset |
| `normie.get<S, i64>(5)` | The row with this key, as an `Option` |

Rows come in the order you ask for, and then by key.

### Filters

`Post.c()` has the table's columns, each with its type, so `Post.c().title.eq(5)` doesn't compile. They have `eq`, `ne`, `lt`, `le`, `gt`, `ge`, `one_of`, `is_null` and `is_not_null`; text also has `like`, `contains` and `starts_with`. Several `filter`s must all pass. `sql.or_all([...])` is for either.

`linked` and `unlinked` look at the other side of a relation:

```blood
// People who wrote about Blood
User.c().id.linked(Post.c().author_id, Post.c().title.contains("Blood"))
// People who wrote nothing
User.c().id.unlinked(Post.c().author_id, normie.any())
```

A filter is a plain `sql.Query`, so you can always write one yourself, with values still sent safely: `sql"${Post.c().views} % $n = 0"`.

## Writing

Each model comes with a struct for new rows. `Post.New` has the columns of a `Post`, and you can leave out what has a default, is an `Option`, or is a key the database picks. Forget one that you can't leave out, and it doesn't compile.

```blood
let post = Post.create(Post.New { author_id: 1, title: "Hello" }).run()?
```

`run` returns the whole row, with its new `id`. For many rows at once, all of them or none:

```blood
let n = normie.create_many([Post.New { author_id: 1, title: t.clone() } for t in titles])?
```

`update` and `delete` start with a filter, so you can't forget it. `normie.any()` is for every row there is.

```blood
let p = Post.c()
let changed = normie.update<Post>(p.id.eq(5)).set(p.title.to("New")).set(p.views.add(1)).run()?
let gone = normie.delete<Post>(p.author_id.eq(1)).filter(p.views.lt(10)).run()?
```

| Change | Makes the column |
|---|---|
| `to(x)` | `x` |
| `to_option(x)`, `to_null()` | `x`, or `NULL` for `None` |
| `add(n)`, `sub(n)` | That much more or less than it is |
| `to_sql(q)` | What the database makes of `q`: `p.title.to_sql(sql"upper(${p.title})")` |

| Ending | Result |
|---|---|
| `.run()` | How many rows |
| `.all()` | The rows: changed ones as they are now, deleted ones as they were |
| `.one()` | The only row. With none it fails with `NotFound`, with more it fails with `Decode`, and either way nothing is written |

`update` takes a shape as well, to get the changed rows back with their relations: `normie.update<Article>(...)`.

A write that you never `run` doesn't compile either.

### Only if

Put the condition in the filter, and the database checks it and makes the change in one step. Nobody can spend the same coins twice, even from two programs at once:

```blood
let c = Purse.c()
let paid = normie.update<Purse>(c.user_id.eq(user)).filter(c.coins.ge(50)).set(c.coins.sub(50)).run()? == 1
```

### When the row may be there already

```blood
// 100 coins for a new user, or 100 more for one we know
let purse = Purse.create(Purse.New { user_id: user, coins: 100 }).or_update(c.user_id, [c.coins.add(100)]).run()?
// None when somebody has this name
let tag = Tag.create(Tag.New { guild_id, name: "rules" }).unless_taken(Tag.c().guild_id.with(Tag.c().name)).run()?
```

The columns you name need a `UNIQUE` in the database, or to be the key. Several that are unique together go in one with `with`. Without either of these, a row that is there already makes `create` fail with `UniqueViolation`.

### Together

Writes that belong together go in a transaction, where all of them happen or none:

```blood
sql.tx_write { mut tx => provide { sql.InTx(tx.id()) } {
    let _ = normie.delete<Comment>(Comment.c().post_id.eq(5)).run()?
    let _ = normie.delete<Post>(Post.c().id.eq(5)).one()?
} }?
```

## Good to know

- A `find` is one query, and one more for each relation in the shape. A relation takes another query for every 4000 different keys.
- Put an index on your foreign keys. Without one, each of those queries reads the whole table.
- They are separate queries, so another writer can get in between. Where that matters, use a transaction.
- Related rows come in the order of their keys, all of them. A shape can't filter, sort or limit its relations yet.
- A shape can't contain itself. For a tree, write a shape for each level.
- Keys of more than one column aren't supported.
- `Usage` means that a write makes no sense: nothing to `set`, a column set twice or from another table, or an empty filter.
- SQLite turns a sum that doesn't fit in an `i64` into an `f64`. Where numbers may get that far, filter with `le`.
- Only SQLite has been tried so far.

## Working on it

```sh
blood test
blood check
blood lint
blood run blog.main
```
