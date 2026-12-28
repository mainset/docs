---
description: Run up to ten copies of a web service or a worker beside each other. What that's good for, what the app has to be ready for, who gets which request, how to do something only once, and what it costs.
sidebar:
  order: 7.5
---

# Several copies of an app

A web service or a worker can run as several copies of itself, up to ten, beside each other. Your visitors see one
address, and each of their requests goes to one of the copies.

## What it's good for

- **More CPU for a program that uses one.** Node.js runs your code on one CPU, so at size L it doesn't get faster with
  XL. Three copies do three things at the same time.
- **The app goes on when one copy ends.** An error that ends the program takes one copy with it. The others answer,
  and that one is started again.
- **More jobs at once,** if it's a [worker](./12-workers-and-timers.md#a-worker).

> [!IMPORTANT]
> All copies run on the same server. When that server restarts or breaks, they're away together, just as one would be.
> An app on several servers isn't possible yet.

In [free](./17-free-apps.md#what-isnt-in-it) an app has one copy.

If the app runs out of memory, copies don't help: each of them needs as much as one does. Pick a bigger
[size](./07-sizes-and-usage.md#sizes) then.

## How to get them

The app → **Settings** → **Size** → **Copies** → **Resize and deploy**. Each copy has the whole size, and your
workspace needs the memory for all of them: three of size S take 1.5 GB. The 1 GB a workspace gets at first is two
copies of size S, or four of size XS.

Together they have 8 GB of memory at most:

| Size  | Copies at most |
| ----- | -------------- |
| XS, S | 10             |
| M     | 8              |
| L     | 4              |
| XL    | 2              |
| 2XL   | 1              |

It's as many as you set until you change it. None is added or removed by itself. Each environment has its own number.

## What your app has to be ready for

**What one copy keeps in its memory or in `/tmp`, the others don't have.** Two requests of the same visitor may go to
two copies. So look for these before you run a second one:

| If the app keeps this itself          | Then with copies                           | Better                                                     |
| ------------------------------------- | ------------------------------------------ | ---------------------------------------------------------- |
| Sessions, such as `express-session`'s | People are signed out at every other click | Keep them in your database or Redis, or in a signed cookie |
| Uploaded files in `/tmp`              | The next request doesn't find them         | An object storage service                                  |
| A cache                               | Each has its own, and one may be older     | Fine if that does no harm. If it does, keep it in Redis    |
| Counters, such as a rate limit        | Each counts only what it sees              | Count in Redis or the database                             |
| Open WebSockets, such as a chat's     | A message reaches only those on its copy   | Pass messages on through Redis or the database             |

- **Socket.IO** begins with several requests that have to reach the same copy, and here they don't. Let the client start
  with a WebSocket at once: `io(url, { transports: ['websocket'] })`. For messages between copies it needs one of its
  adapters.
- **Database connections multiply.** Three copies with a pool of 10 open 30, and at a deploy the old and the new version
  60 together. Many databases allow 100 or fewer. Give each copy a smaller pool.
- **Two workers mustn't take the same job.** Most queues see to that. With a table in PostgreSQL, let each lock the row
  it takes:

```sql
DELETE FROM jobs
WHERE id = (
  SELECT id FROM jobs
  ORDER BY id
  FOR UPDATE SKIP LOCKED
  LIMIT 1
)
RETURNING *;
```

Do the job before you commit. If the copy ends in the middle of it, the job is back in the table.

## Doing something only once

What the app does when it starts, or every hour from within, each copy does.

- **Database migrations** belong in the [release command](./01-web-services.md#the-release-command). It runs once for a
  deploy, before any copy starts.
- **Something at set times** is a [timer](./12-workers-and-timers.md#a-timer). There's never more than one run of it.
- **Something small in the app itself:** `HOSTING_COPY` says which copy it is, from `1`. An app without copies has `1`
  too:

```js
if (process.env.HOSTING_COPY === '1') {
  setInterval(removeOldCarts, 60 * 60 * 1000);
}
```

> [!NOTE]
> At a deploy, the first copy of the old version and that of the new one both run for a while. So it's fine for what does
> no harm twice. What must never happen twice needs a lock in your database.

## Who gets which request

- **They take turns.** Each request goes to the next copy, whoever it's from. A WebSocket stays with its copy until it
  ends.
- **One that's gone is passed over.** A request that can't reach the copy whose turn it is goes to another one, until
  that copy runs again. Only what it was just answering is lost, with a 502.
- **A request that reached a copy is never sent to a second one.** So an order isn't placed twice by us, and a request
  that makes your app crash ends one copy, not all of them.
- **One that hangs still gets its share,** and those visitors wait. After a few minutes without an answer
  [it's started again](./01-web-services.md#when-the-app-hangs), and the other copies go on. If your app knows that it
  can't go on, let it end: that's quicker.

## What a deploy does

1. The release command runs, once.
2. The first copy of the new version starts, and has to be [healthy](./01-web-services.md#the-health-check).
3. The others start, all at once, and have to be healthy too.
4. New requests go to the new copies. The old ones finish what they have, and are told to stop.

If one of them doesn't get healthy, all the new ones are removed, and the old ones go on serving. A worker's copies
start in the same way: each has to run for 10 seconds, or its
[health command](./12-workers-and-timers.md#a-health-command) has to work.

## What you see of them

- **Logs** has all copies' lines together. `#2` before a line says that the second copy printed it.
- **Usage** shows the memory and the CPU of all copies together, with the limit of all of them. The advice beside it is
  about the size of one.
- **A deploy's page** says how many there were.

## What it costs

The memory of all copies counts, for every second they're there: three of size S are 1.5 GB, so about €2.40 of
[credit](./07-sizes-and-usage.md#this-months-usage) a month. At a deploy the second version
counts for as long as the deploy takes, as always, and that is next to nothing.

They also share what [one app can call](./06-network.md#what-an-app-can-call): the new and the open connections are
counted for all of them together.
