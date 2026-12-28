---
title: Relations
description: Connect tables with foreign keys, one to many, one to one, and many to many.
---

A relation is a column that points at another table. You write it once, on the side that has the column:

```blood
@derive(normie.Model)
@normie.Model(table: "posts")
struct Post {
    id: i64
    @normie.Model(references: "users.id", back: "posts") author_id: i64
    title: str
}
```

`references` is the other table and its key. Two names come from this line, and [shapes](/queries/shapes/) use them:

- From a post, the user is `author`: the field without its `_id`. To call it something else, add `name: "writer"`.
- From a user, the posts are `posts`: that's `back`. Leave it out if you never read in that direction.

The types have to match. `users.id` is an `i64`, so `author_id` is one too.

## One to many

That's the one above. A user has many posts, and a post has one author:

```blood
@derive(normie.Shape)
@normie.Shape(of: User.model)
struct Writer { name: str, posts: Vec<Headline> }

@derive(normie.Shape)
@normie.Shape(of: Post.model)
struct Headline { title: str }
```

When the author may be missing, make the column an `Option<i64>`. The author in a shape is an `Option` then, too.

## One to one

A foreign key that is also `unique` can only be there once for each user:

```blood
@derive(normie.Model)
@normie.Model(table: "profiles")
struct Profile {
    id: i64
    @normie.Model(references: "users.id", back: "profile", unique: true) user_id: i64
    site: str
}

@derive(normie.Shape)
@normie.Shape(of: User.model)
struct Member { name: str, profile: Option<Page> }

@derive(normie.Shape)
@normie.Shape(of: Profile.model)
struct Page { site: str }
```

From the user it's an `Option`, as there may be no profile.

## Many to many

A post has many tags, and a tag is on many posts. Give the pairs a table of their own:

```blood
@derive(normie.Model)
@normie.Model(table: "tags")
struct Tag {
    id: i64
    @normie.Model(unique: true) label: str
}

@derive(normie.Model)
@normie.Model(table: "post_tags")
struct PostTag {
    id: i64
    @normie.Model(references: "posts.id", back: "tags", on_delete: "cascade")
    post_id: i64
    @normie.Model(
        references: "tags.id", back: "posts", on_delete: "cascade",
        unique_with: "post_id"
    )
    tag_id: i64
}
```

`unique_with` keeps a post from having the same tag twice. In a shape you go through that table:

```blood
@derive(normie.Shape)
@normie.Shape(of: Post.model)
struct Tagged { title: str, tags: Vec<Label> }

@derive(normie.Shape)
@normie.Shape(of: PostTag.model)
struct Label { tag: Tag }
```

So the first label of a post is `post.tags[0].tag.label`.

## A table that points at itself

```blood
@derive(normie.Model)
@normie.Model(table: "folders")
struct Folder {
    id: i64
    @normie.Model(references: "folders.id", back: "children") parent_id: Option<i64>
    label: str
}
```

The folder it's in is `parent`, and the ones inside are `children`. A shape can't contain itself, so say how deep to go with a struct for each level:

```blood
@derive(normie.Shape)
@normie.Shape(of: Folder.model)
struct Top { label: str, children: Vec<Inner> }

@derive(normie.Shape)
@normie.Shape(of: Folder.model)
struct Inner { label: str }
```

## When the other row is deleted

Without anything else, you can't delete a row that another one points at: it fails with `ForeignKeyViolation`. `on_delete` changes that:

| | Deleting the user |
|---|---|
| nothing | Fails while they have posts |
| `on_delete: "cascade"` | Deletes their posts too |
| `on_delete: "set null"` | Keeps the posts, without an author. The column has to be an `Option` |

## Two relations to the same table

Each needs a name of its own, and so does each `back`:

```blood
@derive(normie.Model)
@normie.Model(table: "messages")
struct Message {
    id: i64
    @normie.Model(references: "users.id", back: "sent") sender_id: i64
    @normie.Model(references: "users.id", back: "received") reader_id: i64
    body: str
}
```

Here they are `sender` and `reader`, and from the user `sent` and `received`.
