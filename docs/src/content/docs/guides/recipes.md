---
title: Recipes
description: Short answers for things that most programs need.
---

These use [the models in these docs](/schema/models/#the-models-in-these-docs), and the `Purse` from [Create rows](/queries/create/#when-the-row-may-be-there-already).

## Is there one?

```blood
fn has_posts(user: i64) -> bool needs { sql.Db } fails { sql.Error } {
    normie.find<Post>().filter(Post.c().author_id.eq(user)).first()?.is_some()
}
```

## Get it, or create it

```blood
fn purse_of(user: i64) -> Purse needs { sql.Db } fails { sql.Error } {
    let c = Purse.c()
    let purse = Purse.New { user_id: user }
    Purse.create(purse).or_update(c.user_id, [c.coins.add(0)]).run()?
}
```

Adding 0 changes nothing, but it makes the database return the row in both cases.

## A leaderboard with places

```blood
fn place_of(user: i64) -> Option<u64> needs { sql.Db } fails { sql.Error } {
    let .Some(purse) = normie.get<Purse, i64>(user)? else { return .None }
    let richer = normie.find<Purse>().filter(Purse.c().coins.gt(purse.coins)).count()?
    .Some(richer + 1)
}
```

People with the same number of coins share a place.

## The last few related rows

A shape loads all related rows. For the last three comments, ask for them:

```blood
fn last_comments(post_id: i64) -> Vec<Remark> needs { sql.Db } fails { sql.Error } {
    let c = Comment.c()
    normie.find<Remark>().filter(c.post_id.eq(post_id)).order(c.id.desc()).limit(3).all()?
}
```

## Say something useful when it's taken

```blood
fn sign_up(name: str) -> str needs { sql.Db } fails { sql.Error } {
    let user = User.create(User.New { name: name.clone() }).run() catch {
        sql.Error.UniqueViolation => return "Somebody is called $name already."
        e => fail e
    }
    "Welcome, ${user.name}!"
}
```

This works when `name` is `unique` in the model.

## Delete what is old

With a column that has `default: "CURRENT_TIMESTAMP"`, dates are text that sorts by time:

```blood
@derive(normie.Model)
@normie.Model(table: "sessions")
struct Session {
    id: i64
    @normie.Model(default: "CURRENT_TIMESTAMP", index: true) created_at: str
}

/// `day` is a date such as `2026-12-01`.
fn forget_before(day: str) -> u64 needs { sql.Db } fails { sql.Error } {
    normie.delete<Session>(Session.c().created_at.lt(day)).run()?
}
```

## Hide rows in place of deleting them

```blood
@derive(normie.Model)
@normie.Model(table: "notes")
struct Note {
    id: i64
    text: str
    hidden: bool = false
}

fn notes() -> normie.Find<Note> {
    normie.find<Note>().filter(Note.c().hidden.eq(false))
}

fn latest() -> Vec<Note> needs { sql.Db } fails { sql.Error } {
    notes().order(Note.c().id.desc()).limit(10).all()?
}
```

A `find` is a value until you run it. So `notes()` is a good place for a filter that you'd forget otherwise.
