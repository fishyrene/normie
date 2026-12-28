---
title: Create rows
description: Create one row or thousands, and say what happens when a row is there already.
---

Each model comes with a struct for new rows. For `Post` it's `Post.New`:

```blood
let post = Post.create(Post.New { author_id: 1, title: "Hello" }).run()?
```

You get the whole row back, with its new `id` and everything else the database filled in.

You can leave out the key, what has a default, and what is an `Option`. Here, `id` and `views` are missing. Leave out something else, and it doesn't compile:

```text
missing_struct_field: title
```

## Don't forget `run`

`Post.create(...)` alone does nothing yet. If you forget `.run()`, the compiler says so:

```text
linear_not_consumed: a `linear` value must be consumed exactly once
```

This is the same for every write in normie.

## An `Option`

A value for a column that can be empty goes in `.Some`:

```blood
let ada = User.create(User.New { name: "Ada", bio: .Some("Likes engines") }).run()?
```

## Many at once

```blood
let titles = ["One", "Two", "Three"]
let posts = [Post.New { author_id: 1, title: t.clone() } for t in titles]
let n = normie.create_many(posts)?
```

All of them are created or none, and `n` is how many. This is much faster than one after the other.

## When the row may be there already

For these examples, everyone has a purse, and a tag has a name that is unique in its guild:

```blood
@derive(normie.Model)
@normie.Model(table: "purses")
struct Purse {
    @normie.Model(key: true, given: true) user_id: i64
    coins: i64 = 0
}

@derive(normie.Model)
@normie.Model(table: "tags")
struct Tag {
    id: i64
    guild_id: i64
    @normie.Model(unique_with: "guild_id") name: str
}
```

`create` alone fails with `UniqueViolation` when a row with the same key or the same unique value is there. There are two other ways.

### Change the one that's there

`or_update` creates the row, or changes the one that's in its place. Other tools call this an upsert:

```blood
// 100 coins for a new user, or 100 more for one we know
let c = Purse.c()
let purse = Purse.create(Purse.New { user_id: 7, coins: 100 })
    .or_update(c.user_id, [c.coins.add(100)])
    .run()?
```

The first argument is what's unique, and the list is [what to change](/queries/update-and-delete/#changes). You get the row as it is now.

### Leave it alone

`unless_taken` creates the row, or does nothing:

```blood
let t = Tag.c()
let tag = Tag.create(Tag.New { guild_id: 1, name: "rules" })
    .unless_taken(t.guild_id.with(t.name))
    .run()?
if tag is .None { std.sys.Stdio.eprintln("That name is taken.") }
```

You get an `Option`: the new row, or `None` when somebody was first.

Columns that are only [unique together](/schema/keys-and-indexes/#unique-together) go together here too, with `with`.

Both are one step for the database. Two programs that do this at the same moment can't create two rows or lose a change.
