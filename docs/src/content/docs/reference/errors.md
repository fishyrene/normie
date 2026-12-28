---
title: Errors
description: What each sql.Error means in normie, and what the compiler says about models and shapes.
---

## While it runs

Everything that touches the database can fail with `sql.Error`:

| Error | In normie it means |
|---|---|
| `NotFound` | `.one()` found nothing |
| `Decode` | `.one()` found more than one row, or a value in the database isn't what the model says |
| `UniqueViolation` | Another row has this key, or a value that has to be `unique` |
| `ForeignKeyViolation` | A row would point at nothing: you delete something that others point at, or create something that points at a row that isn't there |
| `Constraint` | Another rule of the database, such as a `CHECK` |
| `Usage` | The call makes no sense: nothing to `set`, a column set twice or from another table, an empty filter, or a migration for the other database. Or a table or column isn't there: did `normie.migrate` run? |
| `MigrationMismatch` | A migration changed after it ran. `version` says which one |
| `Transaction` | On SQLite, `normie.migrate` inside another transaction |
| `Syntax` | Something is wrong in SQL that you wrote. `at` says where |
| `Connection`, `Timeout` | The database can't be reached, or takes too long |
| `Busy` | Somebody else is writing for longer than SQLite waits |

To do something about one of them, catch it:

```blood
fn rename(id: i64, title: str) -> bool needs { sql.Db } fails { sql.Error } {
    let p = Post.c()
    let _ = normie.update<Post>(p.id.eq(id)).set(p.title.to(title)).one() catch {
        sql.Error.NotFound => return false
        e => fail e
    }
    true
}
```

On PostgreSQL, `sql.pg.Pg.last_server_error()` has the message from the server.

## While it compiles

The text after `assertion_failed:` is from normie.

| It says | What to do |
|---|---|
| `bio: users.bio is Option<str>, not str` | Give the field in the shape the type that it has in the model |
| `email: users has no email` | Correct the name, or add `from` when it has another one |
| `posts: users and posts have no relation called posts` | Add `back: "posts"` to the foreign key |
| `author: posts.author_id can be empty, so this has to be an Option` | Write `Option<Byline>` |
| `profile: there may be many, as profiles.user_id isn't unique` | Write a `Vec`, or make the foreign key `unique` |
| `linear_not_consumed` | A write is missing its `.run()` |
| `missing_struct_field: title` | Give the new row its `title`, or the model a default |

## From the command

| It says | What to do |
|---|---|
| `There is no package.blood here.` | Go to the folder of your package |
| `... has no models yet` | Add `@derive(normie.Model)` to a struct that isn't in a test |
| `Blood can't read ...` | Your code has broken syntax or a name that means nothing. `blood check` says where |
| `... has two migrations with the number 3` | [Two branches added one each](/migrations/change-models/#two-branches-with-a-migration-each) |
| `... has migrations, but no schema.json` | Get `schema.json` back from Git |
| `Nothing was written, as there is a question without an answer.` | Run it in a terminal, where you can answer |
