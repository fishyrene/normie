# normie

An ORM for [Blood](https://github.com/anomalyco/blood), somewhere between Drizzle and Prisma: tables are structs, and so is everything you read from them and write to them. It runs on Blood's own `sql` package.

> [!WARNING]
> **Don't rely on it in production yet.** Blood is pre-alpha, and its cryptography and TLS are unaudited.

Made with Blood 0.0.30, for SQLite and [PostgreSQL](#postgresql).

## Adding it

In `package.blood`, and then `blood pkg lock`:

```blood
deps: [
    Dep { name: "normie", source: .Git { url: "https://github.com/fishyrene/normie", branch: "main" }, caps: [.Clock] }
    Dep { name: "sql", source: .Blood, caps: [.Clock] }
    Dep { name: "sql.sqlite", source: .Blood, caps: [.Clock, .Fs, .Random, .Stdio] }
]
grants: [Grant { via: ["sql.sqlite", "bsqlite"], source: .Blood, caps: [.Clock, .Fs, .Random, .Stdio] }]
```

There is also a command, `normie`, which writes [migrations](#migrations). Build it from a clone of this repository, into a folder of your `PATH`:

```sh
blood build normie.cli.main -o ~/.local/bin/normie
```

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
| `unique_with: "guild_id"` | No two rows share this value and that of the other field. For more fields: `"guild_id, name"` |
| `index: true` | Finding and sorting by it is fast. Keys, foreign keys and unique columns have that already |
| `index_with: "guild_id"` | The same for finding by the other field and this one together. It takes several fields, too |
| `given: true` | You always give this key yourself, such as an id from Discord. Otherwise the database picks a whole number when you leave it out |
| `default: "CURRENT_TIMESTAMP"` | What the database puts in when you leave the column out, as SQL. A plain value goes on the field: `views: i64 = 0` |
| `references: "users.id"` | A foreign key: the other table and its key |
| `name: "author"` | What to call the row it points at. `author_id` is `author` by itself |
| `back: "posts"` | What the other table calls the rows that point at it |
| `on_delete: "cascade"` | Deleting the row it points at deletes this one too. `"set null"` empties the column instead. Without either, a row that something points at can't be deleted |
| `stored: "TEXT"` | The column's type in the database, for a type normie doesn't know |

An `Option` is a column that can be `NULL`. A type of your own works once it has `sql.FromVal` and `sql.ToVal`, and says how it is `stored`.

## Migrations

normie writes the SQL that makes and changes your tables, you read it, and your program runs it.

```sh
normie migrate
```

Run it in your package. It finds the models by itself, and writes `src/migrations/0001_start.blood`. Next to that is `MIGRATIONS`, the list of all of them. Give it to `normie.migrate` where you open the database:

```blood
let _ = normie.migrate(MIGRATIONS)?
```

It runs what didn't run before, all of it or nothing, so call it each time the program starts.

After a change in the models, run the command again. You can name the migration, as in `normie migrate add slugs`. It asks what it can't know:

```
posts.headline is new. Did it have another name before?
  1  No, it's new. The old one goes, with what is in it
  2  Yes, it was title
```

| Command | What it does |
|---|---|
| `normie migrate [NAME]` | Writes the next migration |
| `normie status` | Says what changed in the models since the last one, and writes nothing. It exits with 1 if anything did, so CI can notice a migration that somebody forgot |
| `normie adopt DATABASE` | Starts from a database that something else made |
| `normie generate` | Writes models for the tables that have none, as after `normie adopt` |

- Read what it wrote. Where something gets deleted, a comment says so.
- You can change the SQL until it ran somewhere that matters. A migration that changed after it ran fails with `MigrationMismatch`.
- Keep the whole folder in Git, `schema.json` too: that is what the models are compared with. To take back the last migration, restore the folder and run the command again.
- For a migration of your own, add a file like the others, and list it in `all.blood`.
- Use `normie.migrate` and not `sql.migrate`. SQLite can't change most things about a column, so the table is made again and its rows are copied. With `sql.migrate`, rows of other tables that point at it would be deleted on the way.
- The command asks `blood` what your models say. Mistakes inside your functions don't matter to it, but it stops at broken syntax and at names that mean nothing.

### A database that is there already

```sh
normie adopt old.db    # or postgres://me@localhost/shop
normie generate
```

`adopt` reads the tables, and changes nothing in that database. It writes a first migration that makes the same ones where they are missing, so your old database and a new one start out equal.

`generate` writes a struct for each of them into `src/models.blood`, and says what the models can't. After that the file is yours: change names, types, or what can be empty, and `normie migrate` gets the tables there.

There is nothing to generate from models. `Post.New` and `Post.c()` are there as soon as the struct is, because Blood makes them each time it compiles.

Back the database up before your program runs this for the first time, as there is no way back. normie knows columns, keys, foreign keys and indexes. It lists what else it finds, such as triggers or a `CHECK`. On SQLite, a view stops a migration that makes its table again: put `DROP VIEW` at the start of that migration, and make the view again at the end.

## PostgreSQL

Everything on this page works there too. For PostgreSQL, `package.blood` needs these:

```blood
deps: [
    Dep { name: "normie", source: .Git { url: "https://github.com/fishyrene/normie", branch: "main" }, caps: [.Clock] }
    Dep { name: "sql", source: .Blood, caps: [.Clock] }
    Dep { name: "sql.pg", source: .Blood, caps: [.Clock, .Fs, .Net, .Random] }
    Dep { name: "crypto", source: .Blood }
    Dep { name: "tls", source: .Blood, caps: [.Fs] }
    Dep { name: "crypto.awslc", source: .Blood, allow_ffi: true, caps: [.Random] }
    Dep { name: "tls.awslc", source: .Blood, allow_ffi: true, caps: [.Fs, .Random] }
]
grants: [
    Grant { via: ["sql.pg", "pg"], source: .Blood, caps: [.Clock, .Fs, .Net, .Random] }
    Grant { via: ["sql.pg", "pg", "tls.io"], source: .Blood, caps: [.Fs, .Net] }
]
```

There can be only one grant for each package at the end of a `via`. When you have one for `tls.io` already, because of `http`, leave that one out here.

`normie migrate` sees which of the two your package uses, and writes the SQL for it. In the program:

```blood
provide { crypto.awslc.Sys, crypto.awslc.Live, tls.awslc.Sys, tls.awslc.Live } {
    let pool = sql.pg.Pool.open_url("postgres://me@localhost/shop")?
    defer pool.close()
    provide { sql.pg.Pooled(pool) } {
        let _ = normie.migrate(MIGRATIONS)?
    }
}
```

`crypto.awslc` and `tls.awslc` take care of passwords and encrypted connections. They bring AWS-LC, a library written in C, which is why they have `allow_ffi`. Blood downloads it when you build.

The connection is encrypted when the server can do that, and then its certificate has to be valid. `?sslmode=require` at the end of the address insists on it, and `?sslmode=disable` does without.

Several programs can start at once: one of them runs the migrations, and the others wait for it. When a migration fails, `sql.pg.Pg.last_server_error()` says what PostgreSQL thinks of it.

What is different from SQLite:

- Numbers have sizes. An `i64` is a `BIGINT`, an `i32` an `INTEGER`, an `i16` a `SMALLINT`, and unsigned ones take the next bigger type. A sum that doesn't fit fails, and nothing is written.
- For other types, use a `str` and say how it is `stored`: `"TIMESTAMPTZ"`, `"UUID"`, `"NUMERIC(10,2)"`, `"JSONB"`, `"TEXT[]"`, or an enum of your own. They arrive as text.
- `like`, `contains` and `starts_with` care about upper and lower case. On SQLite they don't, for the letters A to Z.
- Rows that you create with a key of your own don't move the database's count. The next key it picks may be taken then, and `create` fails with `UniqueViolation`. Use `given` for keys that always come from you.
- The names of tables and columns have 63 characters at most.

`adopt` leaves some tables alone, and says which: those with a name that a struct can't have, those with a key of several columns that a foreign key points at, and those with partitions and no key of one column. Its migration makes them, but they get no models and normie never touches them. Views, triggers and functions aren't in the migration.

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

Rows come in the order you ask for, and then by key. Empty cells come last, both with `asc` and with `desc`.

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

The columns you name have to be `unique`, or the key. Those that are `unique_with` each other go together with `with`. Without either of these, a row that is there already makes `create` fail with `UniqueViolation`.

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
- They are separate queries, so another writer can get in between. Where that matters, use a transaction.
- Related rows come in the order of their keys, all of them. A shape can't filter, sort or limit its relations yet.
- A shape can't contain itself. For a tree, write a shape for each level.
- Keys of more than one column aren't supported.
- `Usage` means that a write makes no sense: nothing to `set`, a column set twice or from another table, or an empty filter. Or that a table or column isn't there, as when `normie.migrate` didn't run.
- SQLite turns a sum that doesn't fit in an `i64` into an `f64`, and PostgreSQL fails. Where numbers may get that far, filter with `le`.

## Working on it

```sh
blood test
blood check
blood lint
blood run blog.main
```

The tests for PostgreSQL need a server, and do nothing without one. They work in schemas called `normie_...`, and drop those again:

```sh
NORMIE_POSTGRES=postgres://me@localhost/test blood test
```
