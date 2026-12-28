---
title: Column types
description: Which Blood type becomes which column, and how to use types that normie doesn't know.
---

| Blood | SQLite | PostgreSQL |
|---|---|---|
| `str` | `TEXT` | `TEXT` |
| `bool` | `INTEGER` | `BOOLEAN` |
| `i8`, `u8`, `i16` | `INTEGER` | `SMALLINT` |
| `i32`, `u16` | `INTEGER` | `INTEGER` |
| `i64`, `u32`, `u64` | `INTEGER` | `BIGINT` |
| `f32` | `REAL` | `REAL` |
| `f64` | `REAL` | `DOUBLE PRECISION` |
| `Vec<u8>` | `BLOB` | `BYTEA` |

An `Option` of any of these is a column that can be `NULL`. Without it, the column is `NOT NULL`.

Both databases store whole numbers up to 9,223,372,036,854,775,807. A `u64` can be larger than that, and then writing it fails with `Usage`.

## Dates and other types

normie has no date type. Keep a date as a `str`, and let the database fill it in if you like:

```blood
@derive(normie.Model)
@normie.Model(table: "events")
struct Event {
    id: i64
    @normie.Model(default: "CURRENT_TIMESTAMP") created_at: str
}
```

On PostgreSQL, say how it's `stored` to get a real date there. It still arrives as text:

```blood
@derive(normie.Model)
@normie.Model(table: "events")
struct Event {
    id: i64
    @normie.Model(stored: "TIMESTAMPTZ", default: "now()") created_at: str
}
```

The same goes for `"UUID"`, `"NUMERIC(10,2)"`, `"JSONB"`, `"TEXT[]"`, or an enum of your own.

## Types of your own

Any type works as a column once Blood knows how to turn it into a value and back. An enum that is stored as text:

```blood title="state.blood"
@derive(Copy, Eq, Show)
enum State { Open, Closed }

impl sql.ToVal for State {
    fn to_val(x: State) -> sql.Val fails { sql.Error } {
        .Text(match x { .Open => "open", .Closed => "closed" })
    }
}

impl sql.FromVal for State {
    fn from_val(v: sql.Val) -> State fails { sql.Error } {
        match v {
            .Text("open") => .Open
            .Text("closed") => .Closed
            _ => fail .Decode
        }
    }
}
```

normie can't guess the column's type for these, so the field says how it's `stored`:

```blood title="models.blood"
@derive(normie.Model)
@normie.Model(table: "tickets")
struct Ticket {
    id: i64
    title: str
    @normie.Model(stored: "TEXT") state: State
}
```

From then on it's like any other column, and only takes a `State`:

```blood
let open = normie.find<Ticket>().filter(Ticket.c().state.eq(.Open)).all()?
```
