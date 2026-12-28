---
title: Start from an existing database
description: Let normie read the tables that you have, and write the models for them.
---

The tables are there already, from another tool or by hand. normie can read them and write the first migration and the models for you.

:::caution
Back the database up before your program runs a migration on it for the first time. There's no way back.
:::

## 1. Set up the package

Follow the first two steps of [Add normie to a package](/quickstart/add-to-a-package/): install the command, and add the dependencies. Leave the models out.

## 2. Adopt the database

Give it a SQLite file, or the address of a PostgreSQL database:

```sh
normie adopt old.db
```

```sh
normie adopt postgres://me@localhost/shop
```

This changes nothing in the database. For one with customers and orders in it, it says:

```text
  customers, with 4 columns
  orders, with 3 columns

normie doesn't know these. When a migration makes their table again, they are gone: write them into it
by hand then.

  CHECK in orders

Wrote migrations/0001_start.blood. In a database that has these tables,
it changes nothing.
Now `normie generate` writes models for them.
```

The migration it wrote makes the same tables where they are missing. Your old database and a new one start out equal.

## 3. Generate the models

```sh
normie generate
```

```blood title="models.blood"
/// The tables.
namespace shop

@derive(normie.Model)
@normie.Model(table: "customers")
struct Customer {
    id: i64
    @normie.Model(unique: true) email: str
    nickname: Option<str>
    @normie.Model(default: "CURRENT_TIMESTAMP") created_at: str
}

@derive(normie.Model)
@normie.Model(table: "orders")
struct Order {
    id: i64
    @normie.Model(references: "customers.id", back: "orders", on_delete: "cascade") customer_id: i64
    total: i64 = 0
}
```

The file is yours from here on. Rename structs and fields as you like: `table` and `column` say what they are in the database.

## 4. Look at what is different

Models can't say everything the way your tables do. `normie generate` ends with what the next migration would change:

```text
Models can't say everything in the way that the tables do. `normie migrate` would change this:

  - index orders_by_customer
  - index sqlite_autoindex_customers_1
  + index customers_email_unique
  + index orders_customer_id_index
```

Here, that's two indexes under the names that normie gives them. If you're fine with it, write that migration:

```sh
normie migrate
```

Read it before your program runs it, most of all the lines with a `-`.

## 5. Run the migrations

Where your program opens the database:

```blood
let _ = normie.migrate(MIGRATIONS)?
```

From now on the models lead. Change them, and [let normie write the migration](/migrations/change-models/).

## What it can't take over

normie knows columns, keys, foreign keys and indexes. `adopt` lists what else it finds.

- **Views on SQLite** stop a migration that makes their table again. Put `DROP VIEW` at the start of that migration, and make the view again at the end.
- **Triggers and `CHECK`s on SQLite** are gone when a migration makes their table again. Write them into that migration.
- **Views, triggers and functions on PostgreSQL** aren't in the first migration. They stay in your old database, and a new one only gets them when you write them into it.
- **Some PostgreSQL tables** get no model, and normie never touches them: those with a name that a struct can't have, those with a key of several columns that a foreign key points at, and those with partitions and no key of one column.
- **A table called `schema_migrations`** from another tool stops `adopt`. normie keeps its own notes under that name.
