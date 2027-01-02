---
description: From sign-up to a live URL. Start for free or ask for access, create an app from your GitHub repository, and add one workflow file to it.
---

# Quickstart

This takes an app in Node.js, Bun, Deno, Python, Ruby, PHP, Elixir, Java, .NET, Go or Rust, one with a `Dockerfile`, or a static site from
your GitHub repository to a live URL. You need an owner's role in a workspace, and it's yours if you create one.

## 1. Sign up

1. [Sign up](https://my.mainset.io/signup), and create a workspace.
2. **Confirm your email** with the link we send you. Without it you can't start for free, ask for access or connect a
   repository.
3. **Add a passkey:** account menu → **Security** → **Add a passkey**. It's a key your device keeps,
   unlocked by your fingerprint, face or PIN. The console asks for it before whatever changes what your
   visitors get. Keep the recovery codes you get with it. More in
   [Passkeys and step-up](/en/docs/ms-secrets/guides/passkeys-and-step-up).

## 2. Start for free, or ask for access

**For free:** your workspace → **msHosting** → **Start for free**. Accept the terms, and sign in to a GitHub account that is at least 90 days
old. Your app sleeps while nobody visits it, and what it had in memory is gone then:
[what you get, and what is lost](../02-guides/18-free-apps.md). You see no **Start for free**? It isn't open yet.

**With access** apps never sleep: **msHosting** → **Settings** → **Ask for access**. Say in a few sentences what you'll run
and who uses it, give a link that shows who you are, and accept the terms. A person at mainset reads every request, and the
workspace's owners get an email with the answer. We can't promise how long that takes.

You don't have to wait for it: only the deploy itself needs one of the two.

## 3. Create an app

**msHosting** → **Apps** → **New app**:

- **Where is your code?** Leave **GitHub**, and choose **Continue to GitHub**. Sign in there, and say yes to mainset's app. It
  sees which repositories you choose, and writes on their pull requests:
  [what it may do](../02-guides/03-releases-from-ci.md#what-the-github-app-may-do). Back in the console, pick the repository,
  and check its **Production branch**. Isn't it in the list? Open **Choose repositories at GitHub**, give mainset's app that
  repository, and come back: the list is read again by itself.
- **Name:** 1 to 40 lowercase letters and digits, with hyphens between them, such as `my-shop`. It's part
  of the app's address. Your repository's name is filled in already.
- **Kind:** **Web service** for a program that answers requests, in any language, **Static site** for ready-made files.
  For a program without visitors there are **Worker** and **Timer**, and
  [a guide of their own](../02-guides/12-workers-and-timers.md).
- **Environments:** leave `production`. It's where your visitors are, and one is enough to start with. You can
  [add another](../02-guides/04-deploys-and-rollbacks.md#environments) any time, to try things first.
- **Size** (not for static sites): leave what is picked. That's S, 512 MB of memory, or in free XS, 256 MB.

Choose **Create app**, and confirm with your passkey. The app opens on **First steps**. It already has its address, which
answers 404 until the first deploy.

> [!NOTE]
> Your code is on gitlab.com? [Deploy from GitLab](../02-guides/19-deploy-from-gitlab.md) has its steps and its file.
>
> You'd rather give mainset no access at GitHub? Choose **Without a repository**. It's connected later, after its first run,
> and so it is when the console doesn't ask where your code is.

## 4. Get the code ready

### A Node.js app

Without a `Dockerfile`, msHosting builds the app from its `package.json`. Three things have to be there:

1. **A `start` script** that runs the app. A `build` script runs before it, if you have one.
2. **The lockfile, committed:** `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock` or `bun.lock`. For pnpm,
   `package.json` has to name its version too: `"packageManager": "pnpm@10.1.0"`.
3. **The app listens on the port in `PORT`,** on all interfaces, not on `localhost` only.

This is a whole app that does all of it:

```js
// server.js, started by "start": "node server.js"
import { createServer } from 'node:http';

createServer((request, response) => {
  response.setHeader('content-type', 'text/html; charset=utf-8');
  response.end('<h1>Hello from msHosting</h1>');
}).listen(process.env.PORT ?? 3000);
```

```json
{
  "name": "my-shop",
  "private": true,
  "type": "module",
  "scripts": { "start": "node server.js" }
}
```

Run `npm install` once to make its lockfile, and commit that too.

If your app reads a `.env` file, set its values in the console: the app → **Variables**. A `.env` file [never gets into the image](../02-guides/14-without-a-dockerfile.md#env-files).

### An app in another language

It needs no `Dockerfile` either. Commit its lockfile, and read its section:

| Language                                                                | Besides the code, commit                                                                                                                        |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| [Deno](../02-guides/14-without-a-dockerfile.md#deno)                    | `deno.lock`, and a `start` task in `deno.json`                                                                                                  |
| [Python](../02-guides/14-without-a-dockerfile.md#python)                | `uv.lock`, `poetry.lock` or `requirements.txt`, and a `Procfile` that says how to start it: `web: uvicorn main:app --host 0.0.0.0 --port $PORT` |
| [Ruby](../02-guides/14-without-a-dockerfile.md#ruby)                    | `Gemfile.lock`. Rails starts by itself                                                                                                          |
| [PHP](../02-guides/14-without-a-dockerfile.md#php)                      | `composer.lock`. The `index.php` is in `public`, `web` or the folder itself                                                                     |
| [Elixir](../02-guides/14-without-a-dockerfile.md#elixir)                | `mix.exs` and `mix.lock`. Phoenix starts by itself                                                                                              |
| [Java, Kotlin](../02-guides/14-without-a-dockerfile.md#java-and-kotlin) | `pom.xml`, or `build.gradle` with `gradlew`                                                                                                     |
| [.NET](../02-guides/14-without-a-dockerfile.md#net)                     | The project's file, such as `Shop.csproj`                                                                                                       |
| [Go](../02-guides/14-without-a-dockerfile.md#go)                        | `go.mod` and `go.sum`                                                                                                                           |
| [Rust](../02-guides/14-without-a-dockerfile.md#rust)                    | `Cargo.toml` and `Cargo.lock`                                                                                                                   |

In Python, Go and Rust your own code has to listen on the port in `PORT`, on `0.0.0.0`. The others do that by themselves.

### An app with a `Dockerfile`

Any language works. The container has to:

- **Listen on the port in `PORT`,** on `0.0.0.0`. That's 3000. If yours always takes another one, set it in
  the app → **Settings** → **Port**, before you push.
- **Write to `/tmp` only.** The rest of its disk is read-only.
- **Start without special rights.** A program that changes its user or a file's owner as it starts won't work.
- **Run on Intel/AMD (`linux/amd64`).** The workflow file builds for it. An image you built on a Mac with an
  Apple chip doesn't fit: let the workflow build it.

If your `Dockerfile` only puts a built site behind a web server, you don't need it: deploy that site as a
static site.

> [!NOTE]
> With or without a `Dockerfile`, a new version gets visitors once it answers on `/`. Any answer below 500 is
> fine, so an API that has nothing there and says 404 works too.
> [The health check](../02-guides/01-web-services.md#the-health-check) has the details.

### A static site

The site's build has to make a folder with an `index.html` in it, such as `dist`. There's nothing else to
do, not even for an app that finds its pages in the browser (React Router, Vue Router).
[Static sites](../02-guides/02-static-sites.md) says which file is served at which URL.

## 5. Add the workflow file, and deploy

The app's **First steps** lead you through it.

### With the GitHub App

You picked the repository as you created the app, so one step is left: **Add the workflow**. It opens GitHub's page for a new
file, already filled in with [the file below](#the-workflow-file). Look at it, and commit it to your production branch.

If you created the app without a repository, **First steps** may begin with **Connect GitHub**. You sign in and pick it there,
then.

The commit starts the first run, and that one deploys. If your workspace can't run apps yet, the run fails with
`access_required`: once it's free or has access, open the run on GitHub and choose **Re-run jobs** → **Re-run all jobs**.

### Without the GitHub App

Here the first run introduces your repository, and the second one deploys.

1. Copy [the file below](#the-workflow-file) from the console, where your app's id is filled in, and save it as
   `.github/workflows/deploy.yml`. Commit it, and push. **This first run fails, and it should:** msHosting doesn't know your
   repository yet. The run says `release_not_allowed`. If it names another problem too, such as a missing lockfile, fix that
   and push again.
2. **First steps** now show the repository that the run came from. Check that it's yours, choose **Connect**, and confirm
   with your passkey.
3. If you asked for access, wait for the email that says you have it. Then open the failed run on GitHub, to which **First steps** has a
   link, and choose **Re-run jobs** → **Re-run all jobs**.

> [!WARNING]
> Read the owner and the name letter by letter. Your app's id is in the workflow file, and anybody can
> read that in a public repository. So a stranger's repository can show up here too, with a name that
> looks like yours. The one you connect can deploy to your app.

### The workflow file

For a program, with a `Dockerfile` or without:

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
    runs-on: ubuntu-24.04 # Intel/AMD, as msHosting's servers are
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: mainset/gh-actions/deploy@v1
        with:
          app-id: hap_0123456789abcdef # yours is in the console
          deploy-to: production
```

For a static site, your own steps build it, and the action gets the folder. The `steps` are then:

```yaml
steps:
  - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
    with:
      persist-credentials: false
  - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
    with:
      node-version: 26
  - run: npm ci && npm run build
  - uses: mainset/gh-actions/deploy@v1
    with:
      app-id: hap_0123456789abcdef # yours is in the console
      site-dir: dist # the folder with index.html
      deploy-to: production
```

If you push to another branch than `main`, change it in the file's first lines. With the GitHub App it's filled in.

### When it's live

The run builds the app, deploys it and waits until it's live. The address is in its summary and in the
console, such as `https://my-shop-x7k2p9qd.mset.to`. Open it: that's your app, and the address is the one to
share.

From now on, every push to that branch does the same.

## 6. Try things first, if you like

To see a version before your visitors do, give the app a second environment, such as `staging`: the app →
**Add environment**. Send your pushes there, and take what you like from it to `production`:
[Which environment a push goes to](../02-guides/03-releases-from-ci.md#which-environment-a-push-goes-to).

## When something goes wrong

What the run or the deploy's log says, and what to do:

| It says                                                                                          | Do this                                                                                                                                    |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `release_not_allowed`, though you connected the repository                                       | Compare the app's id in the workflow file with the one in the console, and the repository with the one that's connected                    |
| `access_required`                                                                                | Your workspace can't run apps yet: [start for free](../02-guides/18-free-apps.md#start-for-free), or wait for the email. Then run it again |
| `No OIDC token for this job`                                                                     | The workflow has no `id-token: write` under `permissions`                                                                                  |
| `package.json has no start script`, `No lockfile`, `doesn’t say which pnpm`, `needs a .env file` | [Get the code ready](#4-get-the-code-ready): put it right, and commit it                                                                   |
| `nothing answered on port 3000`                                                                  | The app runs, but it listens on another port, or on `localhost` only                                                                       |
| `/ answered 500`, or another number from 500 up                                                  | The app starts, and fails at its first page. What it printed is in the deploy's log, in the console                                        |
| `The new container stopped before it was healthy`                                                | The app ended by itself, usually with an error. What it printed is in the deploy's log too                                                 |
| `EROFS`, or `read-only file system`, in the app's own words                                      | An app can write to `/tmp` only. See [Files](../02-guides/01-web-services.md#files)                                                        |
| Nothing: the site is live, but its first page is a 404                                           | `site-dir` isn't the folder with `index.html`                                                                                              |
| Nothing: the app is live, and does something wrong                                               | The app → **Logs** shows [what it prints](../02-guides/01-web-services.md#what-your-app-prints)                                            |

Everything else a run can say is in
[When something is refused](../02-guides/20-when-something-is-refused.md#from-github-actions).

Next: [variables and what your app gets](../02-guides/01-web-services.md), a
[database](../02-guides/05-databases.md), and [your secrets](/en/docs/ms-secrets/guides/ms-hosting).
