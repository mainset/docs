---
description: Run a program in the background all the time, or at set times. How a worker is replaced and stopped, a timer's schedule, time zone, runs and failures, and one repository for a web service, a worker and a timer.
sidebar:
  order: 2.5
---

# Workers and timers

Some programs have no visitors. One takes jobs from a queue all day, another cleans up every night. The first is a
worker, the second a timer.

## Which kind to choose

| Kind        | What it's for                                            | Such as                              | It runs                       |
| ----------- | -------------------------------------------------------- | ------------------------------------ | ----------------------------- |
| Web service | A program that answers HTTP                              | An API, a website with a backend     | All the time                  |
| Static site | Ready-made files                                         | A landing page, documentation        | Nothing: the files are served |
| Worker      | A program that always has something to do or to wait for | A queue's consumer, a chat bot       | All the time                  |
| Timer       | A program that does one thing and ends                   | A nightly clean-up, a monthly report | At set times                  |

- **Does somebody open it or call it?** Then it's a [web service](./01-web-services.md). A worker and a timer have no
  address, so nobody can reach them, not even your other apps.
- **Does it have to run more often than every 5 minutes?** Then it's a worker that waits in between.
- **You can't change an app's kind later.** Make a new app instead.
- **Neither is in [free](./18-free-apps.md#what-isnt-in-it).** They take credit, or [a server of your own](./16-own-server.md).

Most of what the guide on web services says goes for both too: [files](./01-web-services.md#files),
[variables](./01-web-services.md#variables) and [what an app prints](./01-web-services.md#what-your-app-prints). They
can have [databases](./05-databases.md) and [secrets](/en/docs/ms-secrets/guides/ms-hosting). What they don't have is a
port, an address and domains. They don't get `PORT` either.

## A worker

This one does a job at a time, and finishes the one it has before it stops:

```js
// worker.js, started by "start": "node worker.js"
import { setTimeout as sleep } from 'node:timers/promises';

let isStopping = false;
process.on('SIGTERM', () => {
  isStopping = true;
});

// Yours: take the next job from your queue. Null: there is none.
async function takeJob() {
  return { id: Date.now() };
}

// Yours: do it.
async function work(job) {
  await sleep(2000);
  console.log(`done: ${job.id}`);
}

while (!isStopping) {
  const job = await takeJob();
  if (job) {
    await work(job);
  } else {
    await sleep(1000);
  }
}

console.log('stopped, with nothing left half done');
process.exit(0);
```

The same in Python:

```python
# worker.py, started by "worker: python worker.py" in the Procfile
import signal
import time

stopping = False


def stop(signum, frame):
    global stopping
    stopping = True


signal.signal(signal.SIGTERM, stop)


def take_job():
    """Yours: take the next job from your queue. None: there is none."""
    return time.time_ns()


def work(job):
    """Yours: do it."""
    time.sleep(2)
    print(f"done: {job}", flush=True)


while not stopping:
    job = take_job()
    if job:
        work(job)
    else:
        time.sleep(1)

print("stopped, with nothing left half done", flush=True)
```

### Make one

1. **msHosting** → **Apps** → **New app**, and choose the kind **Worker**.
2. Pick a [size](./07-sizes-and-usage.md#sizes). XS is enough for a small one.
3. Add the [workflow file](./03-releases-from-ci.md#the-workflow-file), and connect the repository. That's the same as
   for a web service.

What it prints is in the app → **Logs**. Does it calculate for hours?
[Tell us before you start it](./09-what-isnt-allowed.md#what-happens-then).

### It has to end when it can't go on

Nobody can call a worker to see whether it works. So it has to show it itself.

- **End with an error when you can't go on,** such as when the queue doesn't answer any more. msHosting then starts the
  worker again, and it can connect anew. In both examples an error that nobody catches does that.
- **Don't catch an error only to print it and wait.** Such a worker looks healthy, and does nothing. If yours can
  hang, give it a [health command](#a-health-command).
- **It has to go on when there's nothing to do.** One that ends without an error is started again too.

If one worker isn't enough, run [several copies](./13-several-copies.md) of it: always, or
[while it's busy](./13-several-copies.md#more-while-its-busy). Busy means that it uses its CPU. If yours mostly waits for others, such
as for a slow API, a long queue doesn't bring it another copy: set a fixed number then.

### A health command

A worker that hangs doesn't end: it waits for ever for a queue that is gone, or one job never comes to its end. A
health command finds that out. It's a small program of yours that says whether the worker works. msHosting runs it
beside the worker, in the same container, every minute.

The worker leaves a sign each time it goes round:

```js
// In worker.js
import { writeFileSync } from 'node:fs';

while (!isStopping) {
  writeFileSync('/tmp/alive', '');
  // … take a job, and do it
}
```

And the command looks how old that sign is:

```js
// healthy.js
import { statSync } from 'node:fs';

// Longer than your longest job.
const LIMIT_MS = 10 * 60 * 1000;

const age = Date.now() - statSync('/tmp/alive').mtimeMs;
if (age > LIMIT_MS) {
  console.error(`nothing done for ${Math.round(age / 60_000)} minutes`);
  process.exit(1);
}
```

In the app → **Settings** → **Health command**, write one argument on each line, and deploy:

```
node
healthy.js
```

- **Exit code 0 means that it works.** Anything else doesn't, and neither does a command that takes longer than
  30 seconds.
- **After three failures in a row the worker is started again,** the same version with the same settings. The owners get
  an email, once a day at most. The app → **Usage** and its **Logs** say when and how often it was.
- **At a deploy, a new version is live once its health command has worked.** Until then it's asked every 5 seconds, for
  90 seconds at most. Then the deploy fails, and its log has what the command printed.
- **There's no shell,** as with [the command](./01-web-services.md#the-command), and the program has to be in the image.
- **It uses the worker's own memory and CPU.** Don't let it do more than look.
- **Ask only what a new start can help.** If it asks the database, an hour without one is an hour of restarts.

### When a new version takes over

1. The [release command](./01-web-services.md#the-release-command) runs, if you have one.
2. The new version starts beside the old one.
3. Once it has run for 10 seconds without ending, it's live. With a [health command](#a-health-command), once that
   has worked.
4. The old one gets the signal `SIGTERM`, and has 30 seconds to end.

If the new version ends before it's live, the deploy fails, and the old one goes on. The deploy's log has the last lines
it printed.

> [!IMPORTANT]
> Both versions work at once for a moment: until the new one is live, and as long as the old one takes to end. So your
> queue has to cope with two consumers, and give each job to one of them only.

Ten seconds show that it starts, not that it does its work. Look at its **Logs** after a deploy, or give it a health
command.

### How it's told to stop

It gets the signal `SIGTERM`, and some time to end by itself: 30 seconds when a new version is live or
[one of its copies goes](./13-several-copies.md#when-a-copy-goes), 10 when it's stopped or deleted. What still runs after that is
ended.

- **At `SIGTERM`, take no new job, and finish the one you have.** Both examples do that. A program that doesn't listen
  for the signal is cut off in the middle of its job.
- **A job that takes longer is cut off too.** So tell the queue that a job is done only when it is. The queue can then
  give it out again, and doing it a second time must do no harm.
- **The signal has to reach your program:** [how to start it](./01-web-services.md#how-an-app-is-told-to-stop).

## A timer

This one removes what has expired, and says whether it worked:

```js
// cleanup.js, started by "start": "node cleanup.js"
const runId = process.env.HOSTING_RUN_ID;

// Yours: all that is left to do, whichever day it's from.
async function findExpired() {
  return [1, 2];
}

// Yours. Doing it twice does no harm.
async function remove(id) {
  console.log(`removed ${id}`);
}

try {
  const expired = await findExpired();
  for (const id of expired) {
    await remove(id);
  }

  console.log(`${runId}: removed ${expired.length}`);
  process.exit(0);
} catch (error) {
  console.error(`${runId}: failed`, error);
  process.exit(1);
}
```

The same in Python:

```python
# cleanup.py, started by "timer: python cleanup.py" in the Procfile
import os
import sys

run_id = os.environ.get("HOSTING_RUN_ID")


def find_expired():
    """Yours: all that is left to do, whichever day it's from."""
    return [1, 2]


def remove(item):
    """Yours. Doing it twice does no harm."""
    print(f"removed {item}")


try:
    expired = find_expired()
    for item in expired:
        remove(item)
except Exception as error:
    print(f"{run_id}: failed: {error}", file=sys.stderr)
    sys.exit(1)

print(f"{run_id}: removed {len(expired)}")
```

**The exit code says how it went:** 0 means that the run succeeded, any other that it failed. So don't catch an error
and then end as if nothing happened.

### Make one

1. **msHosting** → **Apps** → **New app**, and choose the kind **Timer**.
2. Give it a [schedule](#the-schedule) and a [time zone](#time-zones). Without a schedule it runs only when somebody
   asks.
3. Add the [workflow file](./03-releases-from-ci.md#the-workflow-file), and connect the repository.
4. After the first deploy, press **Run now**, and read what it printed. The deploy itself runs nothing, so it can't tell
   you whether the program works.

**A deploy of a timer only says which version runs next.** It's done at once. A run that is under way goes on with its
own version.

**A changed setting, variable, secret or database reaches a timer with its next run.** You don't have to deploy it
again.

A timer has no release command. If it needs a migration, run that in the web service that uses the same database, or at
the start of the timer's program.

### The schedule

In the console, pick how often and when. For anything else, choose **A cron expression of my own**. It has five fields:
minute, hour, day of the month, month, day of the week.

| Schedule           | It runs                               |
| ------------------ | ------------------------------------- |
| `*/15 * * * *`     | Every 15 minutes                      |
| `0 * * * *`        | Every hour, on the hour               |
| `0 3 * * *`        | Every day at 03:00                    |
| `30 7 * * mon-fri` | Each weekday at 07:30                 |
| `0 4 * * sun`      | Every Sunday at 04:00                 |
| `0 0 1 * *`        | On the 1st of each month, at midnight |

- **At most every 5 minutes:** `*/5 * * * *`. What has to be quicker is a worker.
- **Give a day of the month or a day of the week, not both.** With both, either is enough, as in cron: `0 3 1 * mon` runs
  on the 1st and on every Monday.
- **Short forms such as `@daily` aren't read.**

### Time zones

The schedule goes by UTC, unless you name another time zone, such as `Europe/Kyiv`. The name comes from the
[list of time zones](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones).

Where clocks change, two days a year are special:

| That day               | A time in that hour                                                   |
| ---------------------- | --------------------------------------------------------------------- |
| An hour is left out    | Comes an hour later. In Kyiv a timer for 03:30 runs at 04:30 that day |
| An hour is there twice | Comes once                                                            |

A timer that runs every hour, or more often, does so on these days too. If a time in the night matters to you, choose UTC
or another hour.

### One run at a time

Each environment has one run at a time. **If a timer is due again while its run is still under way, nothing starts.** The
run counts how many times that happened, as skipped. The next one starts at the next set time after it.

**A run that fails isn't tried again, unless you [say so](#try-again-when-a-run-fails).** msHosting can't know how much
of it was done. And if msHosting itself was down at a set time, one run makes up for all that were missed, late.

So a time can be left out, come late, or end halfway. Write your program for that:

- **Do what's left, not today's.** "Send every invoice that isn't sent yet" makes up for a night that failed. "Send
  today's invoices" doesn't.
- **Note what's done, one by one,** in your database. Then the next run goes on where this one stopped, and does nothing
  twice.
- **Use `HOSTING_RUN_ID` within a run.** It's the run's own id (`run_…`): put it into what you print, or send it with a
  request that you may have to repeat. The next run has another one.

### Try again when a run fails

Some failures pass by themselves: a service that didn't answer, a server that restarted. If your program may do the same
work twice without harm, let msHosting try again: in the app → **Settings** → **If a run fails**.

- **Up to 5 more times,** and from 1 to 60 minutes after each failure.
- **Each try is a run of its own,** with its own log and its own `HOSTING_RUN_ID`. `HOSTING_RUN_ATTEMPT` says which try it
  is: `1` for the first, `2` for the next.
- **It uses the version deployed last and the current settings.** So if you deploy a fix in between, the next try has it.
- **The schedule comes first.** If the next set time is sooner than the next try, that run takes its place. The same goes
  for **Run now**.
- **If it goes on like that, msHosting waits longer.** When all tries have failed, and the next time that comes within 12 hours
  fails as well, it waits twice as long before each try, then four times, an hour at most. Once a run works, or you change
  something in the app's settings, it waits as you set it.
- **A run that took longer than 6 hours isn't tried again,** and neither is one that you started yourself.
- **The owners get an email only when the last try has failed.**

To call off the next try, open the run and press **Don't try again**. Stopping the timer does that too.

### Run now

**Run now** starts a run at once, whatever the schedule says. Members can do it too. In an environment for visitors the
console [asks for your passkey](./20-when-something-is-refused.md#confirming-its-you).

While another run is under way it's refused (`run_under_way`), and before the first deploy too (`nothing_deployed`).

A run that is under way can be canceled. It gets `SIGTERM`, and 10 seconds to end. Its log keeps what it printed
until then.

### How long a run may take

**6 hours at most.** Then it gets `SIGTERM`, is ended soon after, and has failed. Split longer work into parts, or make it
a worker.

### Memory, and waiting for it

A timer has a [size](./07-sizes-and-usage.md#sizes) as a web service has. It takes that memory only while it runs, and
[costs](./07-sizes-and-usage.md#this-months-usage) only then.

If the workspace's memory is all in use when a run is due, the run waits. It waits as well if no server has room for it.
**After an hour in vain it fails.**

> [!TIP]
> A workspace has 1 GB at first. With a web service and a worker of size S that's used up, and a timer beside them would
> never run. A web service of size S leaves enough for a worker and a timer of size XS.

### What happened

They're in the app → **Runs**, the newest first: when each ran, how it ended, and its log. The log has what was done
to start it, and the last 200 lines it printed. They're there once the run has ended. For a week,
[**Logs**](./01-web-services.md#what-your-app-prints) has everything it printed, while it runs too.

The newest 200 runs of each environment are kept, and all of the last 2 days. After 90 days a run is deleted, except for
the very last one.

**When a run fails, the workspace's owners get an email.** That's for runs that the schedule started, after the last try
if there are several, and only if the one before didn't fail: at most one a day for each environment. While it goes on failing you don't hear of it again, so don't
wait for a second email.

| How it failed                                                    | What to do                                                                              |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `It ended with exit code 1`, or another number                   | Your program ended with an error. Read the end of its log                               |
| `It needed more memory than its size has, and was ended`         | Do the work in smaller parts, or pick a bigger size                                     |
| `It took longer than 6 hours, the longest a run may take, and …` | [Split the work](#how-long-a-run-may-take)                                              |
| `It waited for an hour and never started: …`                     | It says for what. If it's your workspace's memory, pick smaller sizes or stop something |
| `Its server restarted while it ran`                              | Nothing is wrong with it. Press **Run now**, or wait for the next try or the next time  |
| `Its server stopped reporting, so nobody knows how it ended`     | See in your own data what was done, then the same                                       |

### Stop a timer

**Stop** cancels the run that is under way, and nothing runs at the set times until you press **Start**. Starting it runs
nothing by itself: the next run comes at its next time.

To keep it for **Run now** only, choose **Only when I start it** as its schedule instead.

## One repository, several apps

A web service, a worker and a timer often share their code. Then they can share the repository and the way it's built
too. Each is an app of its own, and starts another program of the same image.

**The command says which.** In the app → **Settings** → **Command**, write the program and its arguments, one on each line.
It takes the place of the image's own start command, its `CMD`:

| App               | Kind        | Command              | It starts                                  |
| ----------------- | ----------- | -------------------- | ------------------------------------------ |
| `my-shop`         | Web service | None                 | What the image starts, such as `npm start` |
| `my-shop-worker`  | Worker      | `node`, `worker.js`  | The worker                                 |
| `my-shop-cleanup` | Timer       | `node`, `cleanup.js` | The timer's program                        |

- **There's no shell in between,** so `&&`, `|` and `$NAME` don't work by themselves. If you need them, and your image
  has a shell: `bash`, `-c` and `node prepare.js && node cleanup.js`, each on a line of its own.
- **Empty means the image's own command.** An `ENTRYPOINT` in your `Dockerfile` stays either way.
- **A worker and a web service get a changed command with their next deploy,** a timer with its next run.

Each app gets its own releases, so the workflow deploys to each of them. This one does it one after the other:

```yaml
name: Deploy

on:
  push:
    branches: [main]

# A newer push waits for the deploy before it.
concurrency: deploy-production

permissions:
  contents: read # the checkout
  id-token: write # the token that says which repository this is

jobs:
  deploy:
    strategy:
      max-parallel: 1 # one after the other
      fail-fast: false # the others go on when one fails
      matrix:
        app-id: # yours are in the console
          - hap_0123456789abcdef # my-shop
          - hap_123456789abcdef0 # my-shop-worker
          - hap_23456789abcdef01 # my-shop-cleanup
    runs-on: ubuntu-24.04 # Intel/AMD, as msHosting's servers are
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: mainset/gh-actions/deploy@v1
        with:
          app-id: ${{ matrix.app-id }}
          deploy-to: production
```

- **Connect the repository in each app.** One repository can be connected to several: pick it at GitHub for each
  [new app](./03-releases-from-ci.md#with-the-github-app). Without the GitHub App the first run fails for all three, and each
  app → **CI** then shows the repository. Connect it three times, and run the jobs again. At GitLab it's [one file with the
  component three times](./19-deploy-from-gitlab.md#several-apps-in-one-project).
- **The apps don't change at the same moment.** For a few minutes a new web service works beside an old worker. So what
  one writes into the queue or the database, the other has to understand in both versions.
- **Set the release command in one of them only,** usually the web service. Otherwise your migrations run twice.
- **The image is built and stored once for each app,** and each counts towards
  [your storage](./03-releases-from-ci.md#images).
- **Variables, secrets and databases are each app's own.** A secret group can be bound to all of them. A database is
  [attached to one environment](./05-databases.md#which-databases) at a time: give the others its URL through
  [msSecrets](/en/docs/ms-secrets/guides/ms-hosting).

## A Procfile for a worker

Without a `Dockerfile`, a [`Procfile`](./14-without-a-dockerfile.md#the-procfile) says how to start an app in Python, Ruby,
PHP, Java or .NET. For a repository that is only a worker or only a timer, one line is enough, and its name doesn't matter:

```
worker: celery -A shop worker
```

| The `Procfile` has, besides `release` | What the app starts                                         |
| ------------------------------------- | ----------------------------------------------------------- |
| One line                              | That line, whatever its name                                |
| Several, and one is `web`             | The `web` line. Start the others as apps with a command     |
| Several, and none is `web`            | Nothing: the action refuses it. Name the one to start `web` |

So with a `web` and a `worker` line in one repository, the web service needs no command. The worker is
[an app of its own](#one-repository-several-apps), with the command `celery`, `-A`, `shop` and `worker`, each on a line of
its own.
