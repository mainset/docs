---
description: What a web service has to do on msHosting, what its container gets, its health check, files, logs, variables and settings, and how a deploy replaces it.
---

# Web services

A web service is a program in a container that answers HTTP on one port. In
[most languages](./14-without-a-dockerfile.md) the app's own files say how that container is made. In any other, your
`Dockerfile` does: [how it's built](./03-releases-from-ci.md#how-the-app-is-built).

A program that nobody calls is a [worker or a timer](./12-workers-and-timers.md) instead.

## What it has to do

- **Listen on `PORT`,** on all interfaces (`0.0.0.0`). It's 3000, unless you change it in the settings.
- **Answer its [health check](#the-health-check)** within 90 seconds of starting.
- **Run on `linux/amd64`** (Intel/AMD): that's what msHosting's servers are. The deploy action builds for it.
- **Write to `/tmp` only.** [Files](#files) says what else can't be written to.
- **Bear that it sleeps,** if it's a [free app](./18-free-apps.md#while-it-sleeps): what it had in memory is gone then.
- **Stop when it's told to.** [How an app is told to stop](#how-an-app-is-told-to-stop) says when, and who
  has to do something about it.
- **Bear a second copy of itself for a moment.** During a deploy the old version and the new one run side by
  side, with the same variables and the same database. For more than a moment, there are
  [copies](./13-several-copies.md).
- **Do without special rights.** The container has no Linux capabilities, and can't get any. A program that
  changes its user or a file's owner when it starts won't work.

## The health check

msHosting asks a new version for one path before it sends visitors there:

| The path                             | It's healthy when it answers                                           |
| ------------------------------------ | ---------------------------------------------------------------------- |
| `/`, unless you set another          | Anything from 200 to 499. So an API that says 404 or 401 there is fine |
| One that you set, such as `/healthz` | 200 to 399                                                             |

Set yours in the app → **Settings** → **Health check**. It's worth it: `/` only shows that the app is up. A
path of your own can answer 200 only once the app can really serve, so once it reached its database. Then a
version that can't never takes over from one that can. Don't let it do more work than that.

- The app has 90 seconds from its start. Each question waits 5 seconds for an answer.
- **A path of your own has to answer without a sign-in.** A redirect counts as an answer, and isn't followed.
- **It's asked with your app's own address as `Host`,** as a visitor would. If your framework has a list of
  allowed hosts, put that address on it.
- **It goes on being asked** once the version is live: [When the app hangs](#when-the-app-hangs).
- A `HEALTHCHECK` in your `Dockerfile` is ignored.

When it isn't healthy in time, the deploy fails and says what was answered:
[When a deploy fails](./04-deploys-and-rollbacks.md#when-a-deploy-fails).

### When the app hangs

An app that ends is started again at once. One can also run and do nothing any more: it's in a loop without an end,
or waits for ever for a database that is gone. So once a version is live, msHosting asks each of its
[copies](./13-several-copies.md) for the same path every minute. After three in a row without any answer, it starts that
copy again: 2 to 4 minutes after it hung.

- **Only silence counts.** Any answer within 10 seconds will do, a 500 or a 503 too. An app that says it has lost its
  database wouldn't find it sooner by starting again. If yours can only be helped by a new start, let it end: that's
  `process.exit(1)` in Node.js.
- **It's the same version, with the same settings.** What was in its memory and in `/tmp` is gone. It gets `SIGTERM`
  first, and has 10 seconds to end.
- **You hear of it.** The workspace's owners get an email, once a day at most for an environment. The app → **Usage** says
  how often it was in the last 24 hours, and a note in its **Logs** is where it stopped. What it printed right before
  is what to look at.
- **Work that takes minutes belongs in a [worker](./12-workers-and-timers.md#a-worker).** An app that is so busy that it
  can't answer for three minutes looks like one that hangs.
- The questions aren't counted as requests. In your app's own log they have the user agent `msHosting-health-check`.

## Files

Nothing an app writes is kept.

- **The disk is read-only.** A program that writes beside its code fails with `EROFS` or
  `read-only file system`.
- **`/tmp` can be written to.** It has room for 256 MB, is in memory, and counts towards the app's memory.
  It can't hold programs to run, and it's empty after every start.
- **A folder the image declares with `VOLUME`** works like `/tmp`: 256 MB in memory, empty at every start. An
  image can have up to 16 of them.

Keep data in a [database](./05-databases.md), and files with an object storage service.

## What the container gets

| Variable               | Value                                                                                           |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| Your own               | The environment's [variables](#variables)                                                       |
| Your secrets           | Those of the [msSecrets](/en/docs/ms-secrets/guides/ms-hosting) groups bound to the environment |
| Your databases         | The URL of each [attached database](./05-databases.md), such as `DATABASE_URL`                  |
| `PORT`                 | The port to listen on                                                                           |
| `HOSTING_URL`          | The app's own address on `mset.to`, such as `https://my-shop-x7k2p9qd.mset.to`                  |
| `HOSTING_ENVIRONMENT`  | The environment's name, such as `production`                                                    |
| `HOSTING_RELEASE_ID`   | The release (`rel_…`)                                                                           |
| `HOSTING_COMMIT_SHA`   | The commit it was built from                                                                    |
| `HOSTING_COPY`         | Which of its [copies](./13-several-copies.md) it is, from `1`                                   |
| `HOSTING_PULL_REQUEST` | In a [preview](./15-previews.md) only: the pull request's number                                |

Memory and CPU are those of its [size](./07-sizes-and-usage.md#sizes). There's no swap: an app that needs
more memory than it has is ended, and started again. It can have about 250 processes and threads at once.

## What your app prints

The app → **Logs** shows it, from both outputs (`stdout` and `stderr`), with the time of each line. There's
nothing to set up. You see the newest lines, and new ones come while you look.

**Look for something** with the fields above the lines:

- **Words:** each of them has to be in the line, in upper or lower case. `timeout /cart` finds
  `POST /cart: Timeout after 30s`. Patterns (`*`, `.*`) are looked for as they are.
- **Printed to:** many programs print their errors to `stderr`, and some print everything there.
- **Up to:** what was printed until that moment, in your time. For what was before it, press
  **Show earlier lines**.

In what you find, the time of a line leads to everything that was printed around it.

Good to know:

- **It's kept for 7 days,** the newest 50 MB of each environment, on the server the app runs on. Every version's
  lines are together, and a stopped app's are still there. They go when you delete the environment, or when the app
  moves to another server. To keep them longer, [send them to a log service of your own](./17-log-service.md).
- **Your secrets are taken out:** the values of the app's variables, secrets and database URLs show as
  `[redacted]`. Values under 8 characters stay as they are. With more than about 300 KB of values in all, the
  page says so and shows no output.
- **Every member of the workspace can read it.** So don't print what your visitors tell you.
- **A workspace can read 500 MB a day here,** all its members together: about 8 hours of looking at an app that prints a
  lot. After midnight UTC it goes on. A [log service](./17-log-service.md) gets every line, whatever you read here.
- **A line has 2000 characters at most.** The rest of a longer one is cut off.
- **An app that prints a lot,** more than about 500 lines a second, loses some. A note says where.
- **If a new version didn't start,** what it printed is here too, and in the
  [deploy's log](./04-deploys-and-rollbacks.md#when-a-deploy-fails).

A static site runs nothing, so it has no **Logs**.

## Variables

The app → **Variables**, for each environment: plain settings your app reads, such as `LOG_LEVEL`.

- **Names** are upper-case letters, digits and underscores, and don't begin with a digit. `PORT` and names
  that begin with `HOSTING_` are msHosting's own.
- **Values** have up to 32,768 characters.
- **They take the place of a `.env` file.** An app without a `Dockerfile` never has one when it runs:
  [`.env` files](./14-without-a-dockerfile.md#env-files).
- **A name is there once per environment,** whether it's a variable, a secret or a database's. The second one
  is refused (`variable_conflict`). An environment can have 200 names in all.
- **A change reaches the app with its next deploy.** Until then the console says **Needs a deploy**:
  press **Redeploy**.

> [!WARNING]
> Every member of the workspace can read variables. Passwords, keys and tokens belong in
> [msSecrets](/en/docs/ms-secrets/guides/ms-hosting), which gives them to the app in the same way.

## Settings

The app → **Settings**, for each environment. They apply from the next deploy, but for the number of copies: that works
at once.

| Setting                  | Notes                                                                                                                                                       |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Deploy what CI publishes | On: what a push publishes for this environment is deployed at once. Off: you deploy it. At first on, but for one for visitors that isn't the app's only one |
| Port                     | What the app gets as `PORT`. At first 3000                                                                                                                  |
| Health check             | [Its path](#the-health-check), at a deploy and each minute after. At first `/`                                                                              |
| Size                     | [Memory and CPU](./07-sizes-and-usage.md#sizes). At first what you picked for the new app                                                                   |
| Copies                   | [How many of it run](./13-several-copies.md) beside each other: always, or while it's busy. At first 1                                                      |
| Command                  | [What starts the app](#the-command), in place of the image's own command. At first none                                                                     |
| Release command          | [What runs before a new version starts](#the-release-command), such as database migrations. At first none                                                   |

Only an owner can change them. For an environment for visitors, the console asks you to
[confirm it's you](./20-when-something-is-refused.md#confirming-its-you).

## A deploy, step by step

1. The server gets the new version's image.
2. It runs the release command, if you have one. The old version goes on serving.
3. The new version starts beside the old one, and has to pass its health check.
4. New requests go to the new version.
5. The old one finishes the requests it has, and is [told to stop](#how-an-app-is-told-to-stop).

If anything fails before step 4, the new version is removed, and the old one goes on serving. The deploy's
log then has the last 50 lines the app printed.

> [!IMPORTANT]
> A WebSocket is cut at your deploys, once the old version ends: see
> [Long connections](./06-network.md#long-connections).

## How an app is told to stop

It gets the signal `SIGTERM`, and some time to end by itself. What still runs after that is ended, and its open
requests are cut.

| When                                                              | New requests           | `SIGTERM` comes                                          | The app then has |
| ----------------------------------------------------------------- | ---------------------- | -------------------------------------------------------- | ---------------- |
| A new version is live                                             | Go to the new version  | 10 seconds later                                         | 30 seconds       |
| [One of its copies goes](./13-several-copies.md#when-a-copy-goes) | Go to the other copies | Once its requests are answered, 10 minutes later at most | 30 seconds       |
| It's stopped or deleted                                           | Are answered with 404  | At once                                                  | 10 seconds       |
| A [free app](./18-free-apps.md#while-it-sleeps) falls asleep      | Wait until it's awake  | At once                                                  | 10 seconds       |

**Most apps need nothing for this.** At a deploy, a request that takes less than 10 seconds is over before the
signal comes. If yours take longer, let the app answer them first:

```js
const server = createServer(answer).listen(process.env.PORT);

// Take no new requests, and end once those it has are answered.
process.on('SIGTERM', () => server.close(() => process.exit(0)));
```

**The signal has to reach your program:**

- **Without a `Dockerfile`,** it goes to the **last** command of the `start` script, or of a `Procfile`'s line.
  `node migrate.js && node server.js` works. With `node server.js; echo done`, or a `&` after it, the app is cut
  off at once.
- **With a `Dockerfile`,** it goes to what `CMD` starts. Name your program there: `CMD ["node", "server.js"]`.
  `npm start` and shell scripts don't pass it on. In a script, start the app with `exec`: `exec node server.js`.

## The command

Your image says what it starts: the `start` script, the line of the `Procfile`, or `CMD`. In **Settings** → **Command**
you can name another program, with one argument on each line:

```
node
server.js
```

- **It takes the place of the image's `CMD`.** An `ENTRYPOINT` in your `Dockerfile` stays. Empty means the image's own.
- **There's no shell.** If you need one, and your image has it: `bash`, `-c`, and the whole command, each on a line of
  its own.
- **At most 32 lines,** each up to 1,024 characters.

Most apps don't need it. It's for a repository that is
[several apps](./12-workers-and-timers.md#one-repository-several-apps), such as a web service and a worker.

## The release command

A command that runs in the new version, before it starts, with the environment's new variables: usually the
database's migrations. In **Settings** → **Release command**, write one argument on each line:

```
npm
run
migrate
```

- It has 15 minutes. If it fails or takes longer, nothing changes, and the old version goes on serving.
- What it prints is in the deploy's log.
- **Its program has to be in the image.** In a Node.js app without a `Dockerfile`, the development dependencies
  are gone by then. So a migration tool belongs in `dependencies`. The same goes for Python, Ruby and PHP.
- It runs again at every deploy, also when you roll back or change the size. So it must do nothing when
  there's nothing to do.
- **A migration must suit the version before it too:** that one still runs while the command does its work, and
  you may want to go back to it. Add first, and remove only once no version uses it any more.
