---
description: Connect a Postgres, MySQL, MongoDB or Redis database by its URL, or create one in your Supabase account. Attach it to an app, let msHosting's addresses in, and replace the URL.
---

# Databases

mainset doesn't run a database for you yet. Your app uses one that runs elsewhere:

- **one you have,** at a database service or on a server of your own: [connect it](#connect-one) by its URL;
- **a new one at Supabase:** sign in there, and msHosting [creates it in your account](#create-one-at-supabase).

Either way msHosting keeps the URL as a secret, and hands it to the app as a variable.

## Connect one

1. **msHosting** → **Databases** → **Connect a database**. Give it a name, and paste its URL.
2. **Attach…**, and pick the app and the environment.
3. Deploy the app. It has the variable from its next deploy on. A [timer](./12-workers-and-timers.md#a-timer) needs no
   deploy: its next run has it.

In the app, read the variable:

```js
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
```

Only an owner can connect, attach or change a database, and the console asks for a passkey each time. It
takes [access](./08-access-and-limits.md), [free apps](./18-free-apps.md) or [a server of your own](./16-own-server.md): a new workspace can't
connect one yet.

## Create one at Supabase

> [!NOTE]
> We open this step by step. If the console has no **Sign in to Supabase**, make the project at Supabase yourself, and
> [connect it](#connect-one) by its URL.

You need an account at [Supabase](https://supabase.com). What you get is a project of your own there, with a
Postgres database.

1. **msHosting** → **Databases** → **Sign in to Supabase**. There, pick your organization, and let mainset in.
2. Back in the console, choose a name, a region, and the [library your app connects with](#which-library). The
   region nearest to your apps is marked.
3. **Create database**. It takes Supabase one to three minutes, and you can close the page meanwhile.
4. **Attach…**, and deploy the app, as with any other database.

You have a project at Supabase already? [Connect it](#connect-one) by its URL: in Supabase, **Connect** →
**Session pooler**. Put your password into the URL, and add [the end your library needs](#which-library).

- **Supabase may charge you for the project,** by your plan there. That's between you and Supabase.
- **On Supabase's free plan** a project [is paused](https://supabase.com/docs/guides/platform/free-project-pausing)
  after about a week with little activity, and you can have two that are active. When your app suddenly can't
  connect, look there first.
- **mainset gives its access back** once the database is there. What it keeps is the database's URL. To check, or
  to take the access back yourself: in Supabase, your organization's settings → **OAuth Apps** → **Authorized
  apps**.
- **Deleting it here doesn't delete it there.** The project stays at Supabase, with its data and its price,
  until you delete it in Supabase.

### Which library

With both, the connection is encrypted. But Supabase signs its certificates itself, and libraries want to
hear about that in different words:

| Your app connects with                                                                                                 | Choose                 | The URL ends with    |
| ---------------------------------------------------------------------------------------------------------------------- | ---------------------- | -------------------- |
| `pg` in Node.js, or what is built on it: Drizzle with `pg`, TypeORM, Sequelize, Knex, Prisma with `@prisma/adapter-pg` | **node-postgres (pg)** | `?sslmode=no-verify` |
| postgres.js, psycopg, pgx, `psql` and others                                                                           | **Any other library**  | `?sslmode=require`   |

With the wrong one, the app can't connect. `self-signed certificate in certificate chain` in its
[logs](./01-web-services.md#what-your-app-prints) means that it needs the first. An error about the `sslmode`
`no-verify` means that it needs the second. Change it in the database's menu → **Edit…**, then deploy the app.

> [!NOTE]
> Neither of the two checks that it's really Supabase that answers. If your app has to, put [Supabase's
> certificate](https://supabase.com/docs/guides/platform/ssl-enforcement) into its image, tell your library to use
> it, and [give us the URL](#a-new-password-or-a-new-place) with `?sslmode=verify-full`.

### When it couldn't be set up

Now and then Supabase takes too long, or its answer gets lost. The console says so, and msHosting doesn't
try again by itself: a second project could cost you money. Look in Supabase if the project is there.

- **It is:** set a new password under **Database Settings** → **Reset database password**. Then **Replace the
  URL…** here, with the one from **Connect** → **Session pooler**.
- **It isn't:** delete the database here, and create it again.

## Which databases

| Database       | Its URL begins with            | The variable, unless you name another |
| -------------- | ------------------------------ | ------------------------------------- |
| Postgres       | `postgres://`, `postgresql://` | `DATABASE_URL`                        |
| MySQL, MariaDB | `mysql://`, `mariadb://`       | `DATABASE_URL`                        |
| MongoDB        | `mongodb://`, `mongodb+srv://` | `MONGODB_URI`                         |
| Redis          | `redis://`, `rediss://`        | `REDIS_URL`                           |

Another kind of database works too, if the app can reach it over the internet. Keep its URL in
[msSecrets](/en/docs/ms-secrets/guides/ms-hosting) instead.

- **An environment can have several,** each under a name of its own.
- **A database is attached to one environment at a time.** Give `production` and `staging` a database each: then
  nothing you try in `staging` touches your real data.
- **For web services, workers and timers.** A static site has nothing that could read it.
- A workspace can have 20.

## Which URLs are refused

`database_url_invalid`: msHosting can't read the URL. The usual reason is a special character in the password.
Write it as a code:

| Character | `@`   | `:`   | `/`   | `?`   | `#`   | `%`   |
| --------- | ----- | ----- | ----- | ----- | ----- | ----- |
| Code      | `%40` | `%3A` | `%2F` | `%3F` | `%23` | `%25` |

`database_url_unreachable`: your app could never get there. Use the address the database has on the internet,
over IPv4. These are refused:

- `localhost`, a name without a dot (`db`), and names that end in `.local`, `.localhost` or `.internal`;
- private IPv4 addresses, such as `10.0.0.5` or `192.168.1.5`;
- IPv6 addresses;
- a path to a socket.

> [!NOTE]
> msHosting never opens your database, so it can't tell whether it's up or the password is right. Your app
> finds out. Let it print why a connection fails, and read that in the app →
> [**Logs**](./01-web-services.md#what-your-app-prints).

## Let your app in

Many databases let in only the addresses on a list. **msHosting** → **Databases** → **Addresses your apps call
from** has msHosting's. Add **all** of them: your app may run on another server after its next deploy, and a timer at
each run.

- **They can change.** The list gets longer when mainset adds a server. The owners of a workspace with a
  database here get an email three days before an app can run there. If an app suddenly can't reach its
  database, look here first.
- **Take off what isn't listed any more.** An address we gave up can belong to somebody else tomorrow.
- **They aren't yours alone.** Other customers' apps call from the same ones. So letting them in doesn't
  replace a strong password, nor TLS.
- **[Free apps](./18-free-apps.md)** call from other addresses than apps with credit, and an app can go from one to the other. The list has both.
- **An app on [your own server](./16-own-server.md)** calls from that server's address, which is on the list too.

## A new password, or a new place

In your database's menu, **Replace the URL…**, then deploy the app. That goes for a database that msHosting
created at Supabase too: change the password there first. The new URL has to be of the same kind of database. For another kind, connect it as a new one.

The app goes on with the old URL until its next deploy, a timer until its next run. So keep the old password working until then, if your
database lets you.

## Detach and delete

**Detach** takes the variable away from the app's next deploy on, or a timer's next run. A database that's attached can't be deleted.

Deleting makes msHosting forget the URL. **Nothing happens to the database itself**, and whoever has the URL
can still use it. To lock an app out at once, change the password there.

## What stays secret

The whole URL: the host and the user name too. Once it's saved, nobody sees it again, not even you. It's
stored encrypted, and is only opened for a deploy or a run of the app it's attached to. Backups are the matter of
whoever runs the database.
