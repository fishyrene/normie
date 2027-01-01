---
title: Test your code
description: Run your queries against a database in memory, a new one for each test.
---

A function that `needs { sql.Db }` doesn't say which database it is. In a test, give it one in memory:

```blood title="posts_tests.blood"
namespace blog

test "the most read post comes first" {
    provide { std.sys.Host, sql.sqlite.Memory } {
        let _ = normie.migrate(MIGRATIONS)?
        let ada = User.create(User.New { name: "Ada" }).run()?
        let _ = normie.create_many([
            Post.New { author_id: ada.id, title: "Quiet", views: 3 },
            Post.New { author_id: ada.id, title: "Loud", views: 40 },
        ])?

        assert front_page()?[0].title == "Loud"
    }
}
```

`sql.sqlite.Memory` is a new, empty database for each test. Tests can't get in each other's way, and there's nothing to clean up. Your migrations run too, so they are tested along with everything else.

```sh
blood test
```

Blood runs a test again only when something changed that it uses.

## Test for an error

`try` turns a failure into a value that you can look at:

```blood
test "a post that isn't there can't be removed" {
    provide { std.sys.Host, sql.sqlite.Memory } {
        let _ = normie.migrate(MIGRATIONS)?
        assert (try remove(1)) is .Err(.NotFound)
    }
}
```

## Count the queries

`sql.QueryBudget` fails with `Usage` when there are more queries than you allow. That finds a query in a loop before your users do:

```blood
test "the front page takes four queries" {
    provide { std.sys.Host, sql.sqlite.Memory } {
        let _ = normie.migrate(MIGRATIONS)?
        provide { sql.QueryBudget(4) } { let _ = front_page()? }
    }
}
```

## On PostgreSQL

The database in memory is always SQLite. If your program uses PostgreSQL, most of your code can still be tested this way, but your migrations can't: their SQL is for the other one. Get the tables from a test server instead, and give each test a schema of its own, so that they don't meet:

```blood
fn on_a_server(name: str, url: str)
    needs {
        std.sys.Net, std.sys.Dns, std.sys.Poll, std.sys.Clock, std.sys.Random, std.sys.TlsRoots,
        crypto.Crypto, tls.Tls
    } fails { sql.Error } {
    let pool = sql.pg.Pool.open_url("$url?options=-c%20search_path%3Dtest_$name")?
    defer pool.close()
    provide { sql.pg.Pooled(pool) } {
        sql.exec_script("DROP SCHEMA IF EXISTS test_$name CASCADE")?
        sql.exec_script("CREATE SCHEMA test_$name")?
        let _ = normie.migrate(MIGRATIONS)?
        assert front_page()?.is_empty()
    }
}
```

The test that calls it provides `std.sys.Host`, and the same four layers of `crypto.awslc` and `tls.awslc` as [your program](/quickstart/postgresql/#6-write-and-read).

Never point this at a database that you care about.
