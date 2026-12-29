---
description: Deploy an app in Node.js, Bun, Deno, Python, Ruby, PHP, Elixir, Java, Kotlin, .NET, Go or Rust without writing a Dockerfile. What has to be in the repository, how it's built and started, and what Rails, Django, Laravel, Symfony, Phoenix and Spring Boot need.
sidebar:
  order: 3.5
---

# Apps without a Dockerfile

Is there no `Dockerfile` in the folder that is built? Then its other files say what the app is, and the deploy action
builds it from them:

| There is                                                                                                         | It's built as                                             |
| ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| A `deno.json` or `deno.jsonc` with a `start` task, or a `start` script in `package.json` that begins with `deno` | [Deno](#deno), whatever else is there                     |
| A `package.json` with a `start` script                                                                           | [Node.js or Bun](#nodejs-and-bun), whatever else is there |
| `go.mod`                                                                                                         | [Go](#go)                                                 |
| `Cargo.toml`                                                                                                     | [Rust](#rust)                                             |
| `pom.xml`, `build.gradle` or `build.gradle.kts`                                                                  | [Java or Kotlin](#java-and-kotlin)                        |
| A `.csproj`, `.fsproj`, `.vbproj`, `.sln` or `.slnx`                                                             | [.NET](#net)                                              |
| `Gemfile`                                                                                                        | [Ruby](#ruby)                                             |
| `mix.exs`                                                                                                        | [Elixir](#elixir)                                         |
| `composer.json`, or an `index.php` in `public`, `web` or the folder itself                                       | [PHP](#php)                                               |
| `uv.lock`, `poetry.lock` or `requirements.txt`                                                                   | [Python](#python)                                         |

The first one from the top counts.

Take a `Dockerfile` for another language, for apps that share one lockfile in a folder above, or for an app that needs
a program or a library of the system's. [What it has to do](./03-releases-from-ci.md#with-a-dockerfile)

## In every language

- **Commit the lockfile.** It says which version of each package you tested, and exactly those are installed.
- **Listen on the port in `PORT`,** on `0.0.0.0`. Where a framework does that by itself, its section below says so.
- **Write to `/tmp` only.** The app runs as a user without special rights.
- **Your visitors come by `https`,** and the proxy tells the app so in `X-Forwarded-Proto`. Rails, PHP, Spring Boot,
  Quarkus and .NET believe it without a setting.
- **`build-args` are variables while it's built,** for what a page's scripts need to know (`VITE_API_URL=…`). When it
  runs, it has the [variables](./01-web-services.md#variables) from the console.
- **Never in the image:** `.git`, your repository's `node_modules` and `.venv`, any [`.env` file](#env-files), and what
  your `.dockerignore` lists.

### Styles and scripts of your pages

Does your Ruby, PHP, Python, Elixir, Java, .NET, Go or Rust app have a `package.json` too, with a `build` script and no `start`
script? Then Node.js runs that script while the app is built, for Vite or Tailwind for example. It isn't in the image
that runs the app. Commit the lockfile: without one the script isn't run, and the job's log says so.

### `.env` files

None gets into the image, wherever it is and whatever comes after `.env` in its name. The run's log says which
ones were left out.

- **While the app is built, they're there.** So `.env.production` of Vite or Next.js works. Only `.env.local` and
  `.env.*.local` aren't.
- **When it runs, they aren't.** Set plain settings as [variables](./01-web-services.md#variables) in the console,
  and keep passwords and keys in [msSecrets](/en/docs/ms-secrets/guides/ms-hosting), not in the repository. The app
  reads both from its environment, such as `process.env.LOG_LEVEL`.
- **A `start` script with `--env-file=.env` is refused,** because Node.js doesn't start without the file. Write
  `--env-file-if-exists=.env`, and it works on your computer and here. In a `Procfile`, leave `--env-file` out.

### The Procfile

A file named `Procfile`, beside your code, says how to start the app. Python always needs one. In Ruby, PHP, Java and
.NET it takes the place of the usual start. Node.js, Deno, Elixir, Go and Rust don't read it.

```
web: gunicorn app:app --bind 0.0.0.0:$PORT
```

- **Only the `web` line runs.** For migrations, set the [release command](./01-web-services.md#the-release-command). A
  `worker` beside `web` is [an app of its own](./12-workers-and-timers.md#one-repository-several-apps).
- **A worker or a timer needs no `web` line,** if its own is the only one:
  [a Procfile for a worker](./12-workers-and-timers.md#a-procfile-for-a-worker).

## Node.js and Bun

`package.json` says what to do:

1. It installs exactly what the lockfile says: `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock` or `bun.lock`. For
   pnpm, `package.json` needs its exact version: `"packageManager": "pnpm@10.1.0"`. Of Yarn, only version 1
   works.
2. It runs the `build` script, if there is one.
3. It removes the development dependencies, and all `.env` files.
4. In the container, `npm start` runs the app with `NODE_ENV=production`. pnpm and Yarn aren't there, so write
   `npm run …` in your `start` script.

**Which Node.js:** the major version in `.nvmrc`, `.node-version` or `engines.node`, such as `24`. Without one of
them, 26. A name like `lts/*` isn't read, and `>=22` in `engines.node` means 26 or newer.

**Bun** runs the app if the `start` script begins with `bun`, such as `bun server.ts`. It's the version in
`packageManager` or `.bun-version`, else the newest 1. With a `bun.lock` and any other `start` script, Bun only installs
the packages, and Node.js runs the app.

## Deno

The tasks in `deno.json` say what to do:

```json
{
  "tasks": {
    "build": "vite build",
    "start": "deno serve --allow-net --allow-env main.ts"
  }
}
```

1. It installs what `deno.lock` says. Run `deno install` and commit that file: the build stops at a package that isn't
   in it.
2. It runs the `build` task, if there is one. So [Fresh](https://fresh.deno.dev) works as it is.
3. In the container, `deno task start` runs the app.

- **The port** is set, whatever your code says. `deno serve` needs `--allow-net` for that. Only a server from `node:http`
  has to read `PORT` itself.
- **At a deploy,** `deno serve` finishes the requests it's answering. If your code calls `Deno.serve` instead, it has to
  do that by itself: `Deno.addSignalListener('SIGTERM', () => server.shutdown())`.
- **Name your packages in `deno.json`** (`imports`) if a second program needs them, such as a
  [worker](./12-workers-and-timers.md) with a command of its own. Of packages that only the code names
  (`import … from 'jsr:…'`), those of the `start` task's program are there, and no others.

**Which Deno:** the version in `.dvmrc` or `.tool-versions`, such as `2.9.10`. Without one of them, 2.9.10.

## Python

The [`Procfile`](#the-procfile) says how to start the app:

| Your app is made with | A line that works                                   |
| --------------------- | --------------------------------------------------- |
| FastAPI               | `web: uvicorn main:app --host 0.0.0.0 --port $PORT` |
| Django                | `web: gunicorn mysite.wsgi --bind 0.0.0.0:$PORT`    |
| Flask                 | `web: gunicorn app:app --bind 0.0.0.0:$PORT`        |

It installs what the first of these files says: `uv.lock`, `poetry.lock`, `requirements.txt`. Development dependencies of
uv and Poetry are left out. The server, such as gunicorn or uvicorn, has to be among your packages.

- **Leave `uv run` and `poetry run` out of the line:** neither is in the container, and your packages' programs are
  found without them.
- **A package that has to be compiled doesn't install.** Many have a ready-made version: `psycopg[binary]` in place of
  `psycopg2`. If yours has none, add a `Dockerfile`.

**Which Python:** the version in `.python-version` or `runtime.txt`, or the range in `pyproject.toml`. That's 3.14 if
your range has it, and without a range too.

### Django

- **Migrations:** the release command `python`, `manage.py` and `migrate`, each on a line of its own.
- **The files of your pages** are gathered with `collectstatic`, if your settings have a `STATIC_ROOT`. Something has to
  hand them out, such as [WhiteNoise](https://whitenoise.readthedocs.io).
- **Django reads its settings while it's built,** and your variables aren't there yet. If it stops at a missing
  `SECRET_KEY`, give it any other value in `build-args`: `SECRET_KEY=only-for-the-build`. The real one goes in
  [msSecrets](/en/docs/ms-secrets/guides/ms-hosting).
- **`ALLOWED_HOSTS`** needs your app's address and your own domains. The address is in `HOSTING_URL`, so you don't have to
  write it down: [how](./15-previews.md#its-address-in-your-code).
- **For `https`** it needs one line: `SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')`. Without it, forms
  may be refused, and redirects can go in circles.

## Ruby

It installs your gems by `Gemfile.lock`, without the groups `development` and `test`, and starts Rails, or your
`config.ru` with Puma. Anything else needs a line in a [`Procfile`](#the-procfile).

If you're not on Linux yourself, the lockfile has to be told about it once:

```bash
bundle lock --add-platform aarch64-linux x86_64-linux
```

What `pg`, `mysql2`, `ruby-vips` and `rmagick` need of the system is there.

**Which Ruby:** the version in the `Gemfile`, `.ruby-version` or `Gemfile.lock`, else 4.0.

### Rails

> [!NOTE]
> The `Dockerfile` that `rails new` writes isn't used, because its app can't start here: it writes into its own
> folder. The app is built without it, and the job's log says so. If you've changed it, look there for what to add.

- **Variables:** `RAILS_MASTER_KEY` or `SECRET_KEY_BASE`, and the addresses of the databases. Keep them in
  [msSecrets](/en/docs/ms-secrets/guides/ms-hosting). A new Rails 8 app has four databases, each with a variable:
  `DATABASE_URL`, `CACHE_DATABASE_URL`, `QUEUE_DATABASE_URL` and `CABLE_DATABASE_URL`.
- **SQLite doesn't work,** as an app can't write to a file beside it.
  [Connect a database](./05-databases.md) in its place.
- **Migrations:** the release command `bundle`, `exec`, `rails` and `db:prepare`, each on a line of its own.
- **The health check:** set its path to `/up`, which every new Rails app has.
- **Jobs in the background:** a [worker](./12-workers-and-timers.md#one-repository-several-apps) with the command
  `bundle`, `exec`, `rails` and `solid_queue:start`.
- **Uploads:** keep them in an object storage, with Active Storage. The `local` service can't write here.

It takes about 10 seconds to start at size S.

## Elixir

It gets your packages by `mix.lock`, and makes a [release](https://hexdocs.pm/mix/Mix.Tasks.Release.html). For Phoenix, it
runs `mix assets.setup` and `mix assets.deploy` first. If `assets` has a `package.json`, commit its lockfile too.

The app starts by itself, without a `Procfile`. In the [command](./01-web-services.md#the-command) and the
[release command](./01-web-services.md#the-release-command), your release is called `app`, whatever its name is.

**Which Elixir:** the version in `.tool-versions`, with its Erlang if it says one (`elixir 1.19.3-otp-28`). Else 1.20, or an
older one if `mix.exs` allows only that.

### Phoenix

- **Variables:** `PHX_HOST` is your app's address, such as `shop.example.com`, without `https://`. With another one there,
  LiveView can't connect. For [previews](./15-previews.md#its-address-in-your-code), let your code read `HOSTING_URL` instead. Keep `SECRET_KEY_BASE` (`mix phx.gen.secret` prints one) and `DATABASE_URL` in
  [msSecrets](/en/docs/ms-secrets/guides/ms-hosting).
- **Migrations:** run `mix phx.gen.release` once, and commit what it writes. Then the release command is `app`, `eval` and
  `Shop.Release.migrate`, each on a line of its own, with your app's name in place of `Shop`.
- **[Several copies](./13-several-copies.md) don't know of each other.** What one of them sends with `Phoenix.PubSub`, only
  its own visitors get. PubSub's Redis adapter reaches them all.
- **Memory:** a new Phoenix app takes some 200 MB, so size S at least.

Did `mix phx.gen.release --docker` write a `Dockerfile`? Then that one is used, and works too.

## PHP

It installs your packages by `composer.lock`, without the development ones. Apache serves the folder with your
`index.php`: `public`, `web` or the one it's built from. A `.htaccess` counts. With Composer, every address that isn't a
file goes to `index.php`.

- **Extensions:** the ones that `composer.json` and your packages ask for, such as `ext-intl`. Those for PostgreSQL and
  MySQL are always there. Of others, there are bcmath, calendar, exif, ftp, gd, gettext, gmp, intl, soap, sockets, zip,
  apcu and redis.
- **20 requests at once.** Set the variable `WEB_CONCURRENCY` for another number. Each one takes 30 to 60 MB while it's
  answered, so for more, pick a bigger [size](./07-sizes-and-usage.md#sizes) too.
- **Uploads** are 32 MB at most.
- **Without Composer,** the folder is served as it is. Files that begin with a dot aren't, nor is the `Procfile`.

**Which PHP:** 8.5, or the nearest version that `composer.json` asks for. PHP 7 doesn't work.

### Laravel

- **Variables:** `APP_KEY` (`php artisan key:generate --show` prints one), `APP_URL`, and `DB_CONNECTION` with `DB_URL`
  for the database.
- **SQLite doesn't work,** and new Laravel apps start with it. [Connect a database](./05-databases.md) in its place.
- **Sessions and cache:** leave them in the database, as they are in a new app. Laravel's `storage` is in `/tmp` here, and
  gone at the next deploy.
- **Migrations:** the release command `php`, `artisan`, `migrate` and `--force`, each on a line of its own.
- **Jobs and the scheduler:** a [worker](./12-workers-and-timers.md#one-repository-several-apps) with the command `php`,
  `artisan` and `queue:work`, and another with `php`, `artisan` and `schedule:work`.
- **The health check:** set its path to `/up`.

### Symfony

- **Variables:** Symfony has its defaults in a `.env`, and [none is in the image](#env-files). So set everything that's
  in yours. The job's log names each one. Without one it needs, Symfony answers with an error, and prints nothing.
- **Migrations:** the release command `php`, `bin/console`, `doctrine:migrations:migrate` and `--no-interaction`, each
  on a line of its own.
- **Messages:** a worker with the command `php`, `bin/console`, `messenger:consume` and `async`.

## Java and Kotlin

Maven or Gradle builds the app, without running its tests: the repository's own `gradlew`, or Gradle 9. The build has to
make one `.jar` that starts by itself, as Spring Boot, Quarkus and Micronaut do. Another way to start it needs a line in a
[`Procfile`](#the-procfile), where the app is `/opt/app/app.jar`.

- **The port** is set for all three, whatever your settings have.
- **Memory:** size S at least. A new Spring Boot app takes some 200 MB. Java may use three quarters of the size for its
  data, and needs the rest for itself.
- **Time to start:** a new Spring Boot app takes about 15 seconds at size S, and a big one several times that. The
  [health check](./01-web-services.md#the-health-check) waits for 90 seconds. With a bigger size, it starts sooner.

**Which Java:** the version in `pom.xml` or `build.gradle`, `.java-version` or `system.properties`, else 25.

## .NET

It publishes the project in the folder. In the folder of a solution, that's the project for the web, or else the one
that is a program. If there are several, say with `context` in which
folder yours is, or add a `Dockerfile` if it needs the projects beside it.

- **The port** is set, whatever address your settings have.
- **If people sign in, keep the keys in your database.** .NET signs its cookies with keys that it makes at the start, and
  writes them to a file. So every deploy signs everybody out, and [several copies](./13-several-copies.md) don't
  accept each other's cookies. `PersistKeysToDbContext` keeps the keys in one place.

**Which .NET:** the one in `TargetFramework`, such as `net10.0`. .NET Framework (`net48`) doesn't work.

## Go

It builds the program in the folder with `go.mod`, or the one in its `cmd` folder. If `cmd` has several, add a
`Dockerfile`. The app starts in a copy of your folder, so it can read its templates from there.

- **It starts without arguments.** The [command](./01-web-services.md#the-command) and the
  [release command](./01-web-services.md#the-release-command) can give it some: your program is called `app` there, so
  `app` and `migrate`, each on a line of its own.
- **Packages that need C don't work,** such as `github.com/mattn/go-sqlite3`: add a `Dockerfile`.
- **There's no shell in the container,** only your program, certificates and time zones.

**Which Go:** 1.27, or a newer one if `go.mod` asks for it.

## Rust

It builds the program of your `Cargo.toml`, as `Cargo.lock` says. If there are several, name yours as `default-run` in
`[package]`. As with Go, it starts in a copy of your folder and without arguments, is called `app`, and has no shell.

Libraries of the system's aren't there, but for OpenSSL. So `sqlx` and `tokio-postgres` work, and Diesel with PostgreSQL
needs a `Dockerfile`.

**Which Rust:** the newest, or the one in `rust-toolchain.toml`.
