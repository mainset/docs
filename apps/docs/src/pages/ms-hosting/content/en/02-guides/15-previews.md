---
description: A copy of your app for each pull request, at an address of its own. How to turn it on, the job in your workflow, which variables, secrets and database it has, a password for whoever opens it, when it ends, what it costs, and why forks get none.
sidebar:
  order: 4.5
---

# Previews of pull requests

Each pull request can have a copy of your app, at an address of its own. You look at the change there before you merge it,
and send the address to whoever should see it. The copy follows every push, and is gone once the pull request is closed.

It works for web services and static sites. A worker and a timer have no address, so there would be nothing to look at.
Previews aren't in [free](./18-free-apps.md#what-isnt-in-it): they take credit, or a server of your own.
And they're for repositories at GitHub only, for now: merge requests at [GitLab](./19-deploy-from-gitlab.md) get none.

## Turn them on

1. **Have an environment for trying things,** such as `staging`. Previews are copies of it. If your app has only
   `production`, [add one](./04-deploys-and-rollbacks.md#environments) that isn't for visitors. It doesn't have to run: what
   counts are its settings, variables and secrets.
2. The app → **Previews** → **Turn on**. An owner does it, and confirms it with a passkey.
3. Put the workflow file that the page shows into your repository, in place of the one that's there.
4. Open a pull request. Its run says the address at the end, and so does the app → **Previews**.

> [!WARNING]
> A preview runs code before anybody has reviewed it. **Whoever can push a branch to your repository can read the
> variables and secrets of the environment that previews are copies of.** Keep nothing there that they shouldn't have, such as
> your customers' data. An environment for visitors can't have previews at all.

## The workflow file

This one deploys to `production` when you push to `main`, and makes the previews. The console shows it with your app's id
filled in, and for a static site with the steps that build it.

```yaml
name: Deploy

on:
  push:
    branches: [main]
  pull_request:
    types: [opened, synchronize, reopened, closed]

permissions:
  contents: read
  id-token: write

jobs:
  deploy:
    if: github.event_name == 'push'
    # A newer push waits for the deploy before it.
    concurrency: deploy-production
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: mainset/gh-actions/deploy@v1
        with:
          app-id: hap_0123456789abcdef # yours is in the console
          deploy-to: production

  preview:
    # Not for a push, nor for a fork's pull request.
    if: github.event.pull_request.head.repo.full_name == github.repository
    # A newer push takes the place of the one before it.
    concurrency:
      group: preview-${{ github.event.number }}
      cancel-in-progress: true
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        if: github.event.action != 'closed'
        with:
          persist-credentials: false
      - uses: mainset/gh-actions/deploy@v1
        with:
          app-id: hap_0123456789abcdef # yours is in the console
          preview: true
```

### If you've changed yours

Then add only what's new:

1. Under `on`, the `pull_request` with its four types. **Don't leave `closed` out:** without it, nothing tells msHosting that
   the pull request is closed, and the preview stays until [its days are over](#when-it-ends).
2. In your `deploy` job, the line `if: github.event_name == 'push'`. Without it, that job runs for pull requests too.
3. If there's a `concurrency` at the top of the file, move it into the `deploy` job. At the top it's for all runs together, and
   previews would wait for each other.
4. The whole `preview` job. Your own steps, such as the build of a static site, go between its two steps. Each of them gets the
   line `if: github.event.action != 'closed'` too, as there's nothing to build then.

If the app → **CI** names one workflow file that may deploy, the job has to be in that one.

### The address, for GitHub

The step's output `url` has the address, for a later step of yours. In a public repository, or with a paid plan of
GitHub's, you can give it to GitHub as a deployment's:

```yaml
preview:
  environment:
    name: preview
    url: ${{ steps.deploy.outputs.url }}
  steps:
    # … the checkout
    - uses: mainset/gh-actions/deploy@v1
      id: deploy
      with:
        app-id: hap_0123456789abcdef
        preview: true
```

## A comment with the address

Connected [with the GitHub App](./03-releases-from-ci.md#with-the-github-app), mainset writes one comment on each pull request that
has a preview, and keeps it up to date:

| App       | Preview                                                                          | Merge commit |
| --------- | -------------------------------------------------------------------------------- | ------------ |
| `my-shop` | **Up** at my-shop-pr-12-k4w7n2xb.mset.to                                         | `4f1c2ab`    |
| `my-api`  | **Failed.** The deploy's log in the console says why. `9d03e71` is still up at … | `4f1c2ab`    |

- **One comment, however often you push.** Several apps of one repository are lines in it. Deleted it? It isn't written again for
  this pull request.
- **The commit is the one GitHub built:** your branch merged into its target. So it isn't your branch's last one.
- **It never says what your app printed.** For that, its links lead to the console, which only your workspace can open.
- **When the preview ends,** the comment stays and says why.

> [!IMPORTANT]
> In a public repository everybody can read the comment, and so [open the preview](#who-can-see-it), unless it has
> [a password](#a-password). The comment says that there is one, and never which.

**Was the app connected without the App?** The app → **CI** → **Comments on pull requests** → **Connect GitHub**, and pick the same
repository. Nothing changes for your deploys.

**Don't want the comments?** Take mainset's app off the repository [at GitHub](./03-releases-from-ci.md#what-the-github-app-may-do).
Your deploys and previews go on. To have the comments back, put the App on the repository again, and connect GitHub again in the
app → **CI**. The next push brings them up to date.

## What it's a copy of

A preview has the settings, size, variables, secrets and databases of the environment you chose. You change them there: a
preview gets the new ones with its next push. It has none of its own, and no domain of yours.

> [!IMPORTANT]
> **The database isn't copied.** All previews and their environment use the same one. When a pull request's
> [release command](./01-web-services.md#the-release-command) changes a table, it's changed for all of them. So let
> migrations only add at first, and take away what's old in a later pull request. They're safer in production that way too.

Your app can find out where it runs:

| Variable               | In a preview                                                                   |
| ---------------------- | ------------------------------------------------------------------------------ |
| `HOSTING_URL`          | Its own address, `https://my-shop-pr-12-k4w7n2xb.mset.to`                      |
| `HOSTING_PULL_REQUEST` | The pull request's number, such as `12`. In any other environment there's none |
| `HOSTING_ENVIRONMENT`  | The name of the environment it's a copy of, such as `staging`                  |

### Its address in your code

Use `HOSTING_URL` wherever your app needs its own address: for links in mails, or to come back after a payment. If the address is
in a variable of yours, every preview has the same one, and it's wrong in all of them.

Some frameworks answer to the addresses they know, and to no other. There it takes a line, with your own domains beside
it if you have some. In Django's `settings.py`:

```python
import os
from urllib.parse import urlparse

ALLOWED_HOSTS = [urlparse(os.environ.get('HOSTING_URL', 'http://localhost')).hostname]
```

In Phoenix's `config/runtime.exs`. Take `PHX_HOST` out of the environment's variables, too:

```elixir
host = System.get_env("PHX_HOST") || URI.parse(System.get_env("HOSTING_URL", "http://localhost")).host
```

In Rails' `config/environments/production.rb`, only if you've turned `config.hosts` on:

```ruby
config.hosts << URI(ENV.fetch("HOSTING_URL", "http://localhost")).host
```

A sign-in with Google, GitHub and the like takes only the addresses you gave them, so it doesn't work in a preview. Let people
sign in there with an email and a password, or with a user made for it.

## Who can see it

**Everybody who has the address.** Nobody can guess it, and search engines are told to leave it out. If that isn't enough,
[turn on a password](#a-password).

On [a server of your own](./16-own-server.md#previews) a preview has an address only once you've given the server a domain for them.

## A password

One user name and one password, for an environment and all its previews. Whoever opens one of them types them in first.
Without them, nobody gets a page or a file of your app.

1. In the app, pick the environment that previews are copies of, such as `staging`. Then **Settings** → **Password** →
   **Turn on**. An owner does it.
2. Copy the user name, which is always `preview`, and the password. Send both with the address.

It's asked for within a few seconds, without a deploy. If one is under way, then once that's over. A new preview asks from its first
second.

- **Everyone in the workspace can look it up,** in the same place and on the page of each preview.
- **You can't choose it.** mainset makes up 22 characters that nobody can guess.
- **Web services and static sites can have one,** also in an environment without previews. An environment for visitors can't: they
  would have nobody to ask for it.
- **Turning it on or off, or getting another one, cuts the WebSockets that are open.** You can do it 5 times an hour in each
  environment.
- **A browser keeps what it got before.** The password is for what it asks for from then on.

> [!IMPORTANT]
> **Somebody who leaves your team still knows the password.** Choose **Get another one** then. The one before stops working,
> and everybody else needs the new one.

If the console says that it **didn't get everywhere**, a server couldn't be told. Until it is, an address may open without the password, or
ask for the one before. Choose **Try again**.

### Open an address that has one

**In a browser,** type in the user name and the password when it asks. It remembers them until you close it.

**With curl,** give it the user name, and it asks for the password. So that's not in your shell's history:

```bash
curl --user preview https://my-shop-pr-12-k4w7n2xb.mset.to
```

**In a test in CI,** keep the password as a secret of your repository, here `PREVIEW_PASSWORD`. For
[Playwright](https://playwright.dev/docs/api/class-testoptions#test-options-http-credentials), in `playwright.config.ts`:

```ts
import { defineConfig } from '@playwright/test';

const url = process.env.PREVIEW_URL!;

export default defineConfig({
  use: {
    baseURL: url,
    httpCredentials: {
      username: 'preview',
      password: process.env.PREVIEW_PASSWORD!,
      // Never sent to any other address that asks
      origin: new URL(url).origin,
    },
  },
});
```

And in the workflow file, after the deploy action with `id: deploy` and the steps that install your tests:

```yaml
- run: npx playwright test
  # No address: the pull request was closed, or it got no preview
  if: steps.deploy.outputs.url != ''
  env:
    PREVIEW_URL: ${{ steps.deploy.outputs.url }}
    PREVIEW_PASSWORD: ${{ secrets.PREVIEW_PASSWORD }}
```

When somebody gets another password in the console, change the secret too.

### What doesn't work behind it

| What                                                                                   | Why, and what to do                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Another app of yours, a webhook or a monitor calls it                                  | It needs the password too: in the header `Authorization: Basic …`, or in the address if it takes one there, `https://preview:<password>@my-shop-pr-12-k4w7n2xb.mset.to`                                  |
| Your app uses the header `Authorization` itself, for a token or a sign-in of this kind | It can't have a password. A request has only one such header, and your app doesn't get it                                                                                                                |
| A page at another address calls it from the browser, as an API                         | For most such calls the browser asks first whether it may (`OPTIONS`), and sends no password with that. It's refused with 401. Let the page and its API have one address, or go without a password there |
| WebSockets                                                                             | They work in Chrome and Edge, and should in Firefox. In Safari, don't count on them                                                                                                                      |

The [health check](./01-web-services.md#the-health-check) needs no password.

## When it ends

| What happens                                                       | The preview                                               |
| ------------------------------------------------------------------ | --------------------------------------------------------- |
| The pull request is merged or closed                               | Ends as soon as GitHub has run its job                    |
| Nobody pushes to it for 7 days (you can say from 1 to 30)          | Ends. The next push makes a new one                       |
| Less than a tenth of the month's credit or traffic is left         | Ends, and none starts. What's left is for your production |
| You choose **End** in the app → **Previews**                       | Ends at once. The next push makes a new one               |
| You turn previews off, or delete the environment they're copies of | All of them end                                           |

A preview that ended is gone, with its output and its deploys. **A new one of the same pull request has another address.**

GitHub runs no job for a pull request with a merge conflict. A push to it changes nothing in its preview until the conflict is
resolved, and closing it doesn't end the preview: that does so when its days are over, or by hand.

## When there's none

The job says why, and isn't red for it: nothing is wrong with your code.

| It says                                           | What to do                                                                                         |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `this app has no previews`                        | Turn them on in the app → **Previews**                                                             |
| `as many previews are there as this app may have` | Close a pull request, end a preview, or allow more there: up to 10 at once. Then run the job again |
| `it was closed meanwhile`                         | Nothing                                                                                            |
| `a newer run has deployed what came after`        | Nothing. You see the newer push                                                                    |
| `it's stopped`                                    | Somebody stopped this preview. Start it on its page                                                |
| `it comes from a fork`                            | See below                                                                                          |
| `GitHub gives Dependabot's jobs no token …`       | Nothing. To see one of its changes, push it to a branch of your own                                |

If the build fails, or the app doesn't start, the job is red as for any deploy, and
[its log says why](./04-deploys-and-rollbacks.md#when-a-deploy-fails). It's red, too, when your workspace has
[no memory or no credit](./08-access-and-limits.md) left.

## Forks

**A pull request from a fork gets no preview.** Its code is a stranger's, and it would run with your secrets. The job isn't
started for one, and GitHub gives it nothing to deploy with.

> [!WARNING]
> A private repository has a setting that changes this: **Settings** → **Actions** → **General** → **Send write tokens to
> workflows from pull requests**. Leave it off. With it on, whoever has a fork can change the workflow file there, and
> deploy a preview that reads your secrets.

To look at a fork's change, read it first, then push it to a branch of your own and open a pull request from that.

## What it costs

Each preview is one more environment while it's there: it takes memory of your workspace's, and
[credit](./07-sizes-and-usage.md#this-months-usage) for every second. The 1 GB a workspace gets at first is enough for your
app at size S and one preview of that size, or two of size XS. So:

- **Give their environment a small size.** Few people look at a preview.
- **Keep fewer of them, for fewer days:** in the app → **Previews**.
- A static site's previews take no memory.

A preview always runs as one copy, however many its environment has. It doesn't count towards the 5 environments of an app.
A workspace can start 60 new ones a day.
