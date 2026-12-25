---
description: Connect a Postgres, MySQL, MongoDB or Redis database by its URL, attach it to an app, let msHosting's addresses in, and replace the URL.
---

# Databases

mainset doesn't run a database for you yet. Your app uses one you have: at a database service, or on a server
of your own. You give msHosting its URL. msHosting keeps it as a secret, and hands it to the app as a
variable.

## Connect one

1. **Hosting** → **Databases** → **Connect a database**. Give it a name, and paste its URL.
2. **Attach…**, and pick the app and the environment.
3. Deploy the app. It has the variable from its next deploy on.

In the app, read the variable:

```js
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
```

Only an owner can connect, attach or change a database, and the console asks for a passkey each time. It
takes [access](./08-access-and-limits.md): a new workspace can't connect one yet.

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
- **For web services only.** A static site has nothing that could read it.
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

Many databases let in only the addresses on a list. **Hosting** → **Databases** → **Addresses your apps call
from** has msHosting's. Add **all** of them: your app may run on another server after its next deploy.

- **They can change.** The list gets longer when mainset adds a server. The owners of a workspace with a
  database here get an email three days before an app can run there. If an app suddenly can't reach its
  database, look here first.
- **Take off what isn't listed any more.** An address we gave up can belong to somebody else tomorrow.
- **They aren't yours alone.** Other customers' apps call from the same ones. So letting them in doesn't
  replace a strong password, nor TLS.

## A new password, or a new place

In your database's menu, **Replace the URL…**, then deploy the app. The new URL has to be of the same kind of
database. For another kind, connect it as a new one.

The app goes on with the old URL until its next deploy. So keep the old password working until then, if your
database lets you.

## Detach and delete

**Detach** takes the variable away from the app's next deploy on. A database that's attached can't be deleted.

Deleting makes msHosting forget the URL. **Nothing happens to the database itself**, and whoever has the URL
can still use it. To lock an app out at once, change the password there.

## What stays secret

The whole URL: the host and the user name too. Once it's saved, nobody sees it again, not even you. It's
stored encrypted, and is only opened for the deploy of the app it's attached to. Backups are the matter of
whoever runs the database.
