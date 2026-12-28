---
title: Transactions
description: Make several writes that all happen, or none of them.
---

Some writes belong together. If a post is deleted and its comments stay, or the other way round, something is wrong. In a transaction, either all of it happens or nothing:

```blood
fn remove(post_id: i64) -> Post needs { sql.Db } fails { sql.Error } {
    sql.tx_write { mut tx => provide { sql.InTx(tx.id()) } {
        let _ = normie.delete<Comment>(Comment.c().post_id.eq(post_id)).run()?
        normie.delete<Post>(Post.c().id.eq(post_id)).one()?
    } }?
}
```

`sql.tx_write` starts the transaction. Inside `provide { sql.InTx(tx.id()) }`, everything that needs a database uses that transaction, also in functions that you call from there. They need no other version for it.

What the block ends with is what the transaction returns. Here, that's the deleted post.

## Going back

When anything in it fails, all of it is undone, and the error goes on to whoever called. In `remove`, `.one()` fails with `NotFound` when there's no such post, and the comments are still there.

To stop it yourself, fail:

```blood
fn give(from: i64, to: i64, coins: i64) needs { sql.Db } fails { sql.Error } {
    let c = Purse.c()
    sql.tx_write { mut tx => provide { sql.InTx(tx.id()) } {
        let paid = normie.update<Purse>(c.user_id.eq(from))
            .filter(c.coins.ge(coins))
            .set(c.coins.sub(coins))
            .run()?
        if paid == 0 { fail .NotFound }
        let _ = Purse.create(Purse.New { user_id: to, coins })
            .or_update(c.user_id, [c.coins.add(coins)])
            .run()?
    } }?
}
```

## When you don't need one

- A single write. `create_many`, `or_update` and an `update` with a condition are each one step already.
- A single read of one table.

A shape with relations takes several queries, though, and somebody may write in between. If it has to be one picture of one moment, read it in a transaction.

## Keep them short

On SQLite only one program can write at a time, and the others wait. Do what takes long, such as asking another server, before you start the transaction.

`normie.migrate` has a transaction of its own. Call it outside of others.
