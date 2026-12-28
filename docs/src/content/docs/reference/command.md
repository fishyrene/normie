---
title: The normie command
description: Everything that you can type after normie.
---

Run it in the folder of your package, or anywhere inside. It needs `blood` in your `PATH`.

| Command | What it does |
|---|---|
| `normie migrate [NAME]` | Compares the models with the last migration, and writes the next one |
| `normie status` | Says what changed since the last migration, and writes nothing |
| `normie adopt DATABASE` | Writes the first migration from the tables of a database |
| `normie generate` | Writes models for the tables that have none |
| `normie help` | Lists the commands |
| `normie version` | Says which version this is |

## `normie migrate`

```sh
normie migrate
normie migrate add slugs
```

Everything after `migrate` is the name. Without one, the name says what changed, such as `add posts.slug`.

When it can't know something, it asks, so run it in a terminal. If nobody answers, it writes nothing. The questions are in [Change your models](/migrations/change-models/).

For the first migration it looks at `package.blood` to see whether you use `sql.sqlite` or `sql.pg`, and asks when you use both. After that, the folder says which one it is.

It writes files and nothing else. Your program [runs the migrations](/migrations/overview/#running-them).

## `normie status`

| It exits with | When |
|---|---|
| 0 | The tables are like the models |
| 1 | The models changed, or something went wrong |

## `normie adopt`

```sh
normie adopt old.db
normie adopt postgres://me@localhost/shop
```

Reads the tables of a database, and changes nothing in it. The package can't have migrations yet. See [Start from an existing database](/quickstart/existing-database/).

## `normie generate`

Adds a struct to `models.blood` for each table of the last migration that has no model. You need it once, after `normie adopt`. From models to code there's nothing to generate.
