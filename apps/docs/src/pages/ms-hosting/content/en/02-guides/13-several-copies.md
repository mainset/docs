---
description: Run up to ten copies of a web service or a worker beside each other, always as many or more while it's busy. When one comes and goes, what the app has to be ready for, who gets which request, how to do something only once, and what it costs.
sidebar:
  order: 7.5
---

# Several copies of an app

A web service or a worker can run as several copies of itself, up to ten, beside each other: always the same number, or
[more while it's busy](#more-while-its-busy) and fewer when it isn't. Your visitors see one address, and each of their
requests goes to one of the copies.

## What it's good for

- **More CPU for a program that uses one.** Node.js runs your code on one CPU, so at size L it doesn't get faster with
  XL. Three copies do three things at the same time.
- **The app goes on when one copy ends.** An error that ends the program takes one copy with it. The others answer,
  and that one is started again.
- **More visitors at once,** if each stays for long, as with WebSockets: every copy has
  [its own number of open requests](./06-network.md#requests-open-at-once).
- **More jobs at once,** if it's a [worker](./12-workers-and-timers.md#a-worker).

> [!IMPORTANT]
> All copies run on the same server. When that server restarts or breaks, they're away together, just as one would be.
> An app on several servers isn't possible yet.

In [free](./18-free-apps.md#what-isnt-in-it) an app has one copy, however busy it is. A range that starts at 1 is
kept, and counts again once there's credit.

If the app runs out of memory, copies don't help: each of them needs as much as one does. Pick a bigger
[size](./07-sizes-and-usage.md#sizes) then.

## How to get them

The app → **Settings** → **Copies** → **Save**. An owner does it. The new number works right away, without a deploy.

Each copy has the whole [size](./07-sizes-and-usage.md#sizes), and your workspace needs the memory for all of them: three
of size S take 1.5 GB. The 1 GB a workspace gets at first is two copies of size S, or four of size XS.

Together they have 8 GB of memory at most:

| Size  | Copies at most |
| ----- | -------------- |
| XS, S | 10             |
| M     | 8              |
| L     | 4              |
| XL    | 2              |
| 2XL   | 1              |

Each environment has its own number. It's as many as you set until you change it, unless you let the load decide.

> [!NOTE]
> Saving another number may cut the open WebSockets of the app once, and they have to connect again. The console says so
> before you save. No request is cut.

## More while it's busy

> [!NOTE]
> We open this step by step, server by server: more copies need room on the one your app is on. Where there's none, the app
> keeps the copies it has, and the console [says why](#when-it-cant-have-more).

The app → **Settings** → **Copies** → **Add copies when it's busy**. Then set two numbers: **At least** as many as it
has when nothing goes on, and **At most** as many as it may ever have.

| Then     | When                                                                                             |
| -------- | ------------------------------------------------------------------------------------------------ |
| One more | Its copies used over 70 % of their CPU for 2 minutes                                             |
| One less | They used under 30 % for 10 minutes, and one less would have been enough for the busiest of them |

- **Never more than the highest number,** however busy the app is. So you know what it can cost at most.
- **One at a time.** From one copy to five takes about 11 minutes, and back about 45. Do you know when many people will come,
  such as after a newsletter? Then set a higher lowest number before, and take it back after.
- **Only CPU counts.** An app that waits for its database isn't busy in this sense, and more copies would only ask that
  database for more. Nor does memory count: for that you need a bigger size.
- **With size XL, a program that uses one CPU never gets a second copy,** such as most in Node.js. XL has 2 CPUs, so it never
  uses more than half of them. Take L or smaller.
- **The highest number is no promise.** It keeps no memory free for you, neither on the server nor in your workspace. What
  happens then: [When it can't have more](#when-it-cant-have-more).
- **A deploy starts with as many copies as there are,** and the number stays until it's over. After a stop, the app starts
  with the lowest number.
- **If a new version can't have so many, it starts with fewer,** such as with a bigger size when the app is busy. The others
  come once they can. With less than the lowest number it only starts if there are fewer than that already.

### When a copy goes

1. It gets no new requests, and ends those it has. That takes 10 minutes at most, as
   [no request may take longer](./06-network.md#long-connections).
2. **A WebSocket that is still open on it after 10 minutes is cut,** and has to
   [connect again](./06-network.md#long-connections). It reaches one of the other copies then. The WebSockets on those
   aren't touched.
3. It gets the signal `SIGTERM`, and has 30 seconds to end. A [worker's](./12-workers-and-timers.md#how-its-told-to-stop) copy gets the
   signal at once: finish the job you have, and take no new one.

What it had in its memory and in `/tmp` is gone with it. If the app gets busy again before it has ended, it stays. The last copy
goes first, so the first one is always there.

### When it can't have more

The app's page says how many copies there are, and why there aren't more. Those that are there go on.

| What is in the way                                        | What helps                                                                                                                                                                                          |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Its server is full                                        | It comes once there's room. If that lasts, write to [contact@mainset.io](mailto:contact@mainset.io). On [your own server](./16-own-server.md#run-an-app-there) you need a bigger one, or less on it |
| As many of a new version would have no room beside them   | The same. All of your copies run twice for a moment at each deploy, so that much has to stay free                                                                                                   |
| The workspace's memory is used up                         | Stop something, or [ask for more](./08-access-and-limits.md#what-you-get)                                                                                                                           |
| The credit wouldn't last a day with one more              | The same. What runs goes on until [it's used up](./08-access-and-limits.md#when-its-used-up)                                                                                                        |
| The new copy didn't work                                  | Look at what its server says. Often the database had no connection left for it. It's tried again after 15 minutes, then after 30, then every hour, or when an owner presses **Try again**           |
| Its server couldn't do it                                 | Nothing to do: it's tried again after 2 minutes, then twice as long after each time, an hour at most                                                                                                |
| Another size is set, and not deployed                     | Deploy it. The one that runs is too big for so many copies                                                                                                                                          |
| mainset can't check your credit right now                 | Nothing to do: it goes on once that works again                                                                                                                                                     |
| Nobody knows how busy it is, or its server doesn't answer | Nothing to do: it goes on once the server answers                                                                                                                                                   |
| The software on your own server is too old                | It updates itself at night, or [at once if you say so](./16-own-server.md#updates). Until then another number needs a deploy, and the load doesn't change it                                        |

Unless the table says something else, it's tried again every minute.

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
  60 together. Many databases allow 100 or fewer. Give each copy a smaller pool. If copies come and go, count with the
  highest number.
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
- **Something small in the app itself:** `HOSTING_COPY` says which copy it is, from `1`. That one is always there, also in
  an app without copies, or when they come and go:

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

- **The app's page** says how many there are while they come and go, if one is starting or ending, and what is in the way
  if there can't be more.
- **Logs** has all copies' lines together. `#2` before a line says that the second copy printed it.
- **Usage** has a graph of how many there were. Memory and CPU are those of all copies together, with the limit of all of
  them. The advice beside it is about the size of one.
- **Activity** says who set the number, and to what. What the load does isn't there: the graph shows it.
- **A deploy's page** says how many that version has, or had at last.

## What it costs

The memory of each copy counts, for every second it's there: three of size S are 1.5 GB, so about €2.40 of
[credit](./07-sizes-and-usage.md#this-months-usage) a month. At a deploy the second version
counts for as long as the deploy takes, as always, and that is next to nothing.

**While they come and go,** it's between the lowest and the highest number, by how busy the app is: with one to five copies of size
S about €0.80 to €4 a month. **Settings** says it for your numbers before you save them.

- **Each copy counts from its start to its end:** also while it ends its last requests, and also if it never worked. If you
  take several away at once, they count until the last of them has ended, 10 minutes at most.
- **Nobody takes a copy away because the credit runs low.** No new one comes then. When it's used up, the whole app stops, as
  always.
- **On [your own server](./16-own-server.md)** copies cost nothing.

They also share what [one app can call](./06-network.md#what-an-app-can-call): the new and the open connections are
counted for all of them together.
