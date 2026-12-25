---
description: Deploy from GitHub Actions without a key. The workflow file, how the app is built, its image, connecting a repository, and who may deploy.
---

# Releases from CI

A push to GitHub runs your workflow. In it, mainset's deploy action builds the app, publishes it as a
release and deploys it. There's no key to create, store or leak: GitHub signs a token for each run that says
which repository, branch and workflow file it is, and msHosting lets only yours in.

Only GitHub Actions can deploy, for now.

## The workflow file

This one is for a Node.js app, or any app with a `Dockerfile`. Save it as `.github/workflows/deploy.yml`. The
console shows it with your app's id filled in.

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
    runs-on: ubuntu-24.04-arm # what msHosting's servers run
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false # no later step needs it, and the build could read it
      - uses: mainset/gh-actions/deploy@v1
        with:
          app-id: hap_0123456789abcdef # yours is in the console
          deploy-to: production
```

`ubuntu-24.04-arm` matters. On an Intel runner (`ubuntu-latest`) the build works too, but slowly: the
runner has to act as an Arm processor.

### A static site

Your own steps build the site, and the action gets the folder:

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

The step fails if the folder has [a file that nobody should read](./02-static-sites.md#limits), such as `.env`.

### A worker or a timer

The file is the same as for a web service. If one repository is a web service and a worker or a timer too,
[one file deploys them all](./12-workers-and-timers.md#one-repository-several-apps).

## The action's inputs and outputs

| Input        | Notes                                                                                                    |
| ------------ | -------------------------------------------------------------------------------------------------------- |
| `app-id`     | Required. The app's id (`hap_…`). It isn't a secret                                                      |
| `deploy-to`  | The environment, by its name. Without it the release is only published, and you deploy it in the console |
| `context`    | The folder to build. The repository's root, unless you say otherwise                                     |
| `dockerfile` | The Dockerfile. `Dockerfile` in the context, unless you say otherwise                                    |
| `build-args` | Arguments of the build, a `NAME=value` on each line. **Never a secret:** they can be read from the image |
| `platforms`  | What to build for. Leave it out: the action asks msHosting                                               |
| `site-dir`   | The folder of a built static site. Not together with `context`, `dockerfile` or `build-args`             |

All folders are given from the repository's root.

| Output       | What                                                                    |
| ------------ | ----------------------------------------------------------------------- |
| `url`        | The environment's address, if it has one. It's in the run's summary too |
| `release-id` | The release (`rel_…`)                                                   |
| `deploy-id`  | The deploy (`dep_…`), if something was deployed                         |
| `image`      | The image, by its digest                                                |

The step waits until the deploy is over, 15 minutes at most:

| What happened                                                          | The step                                             |
| ---------------------------------------------------------------------- | ---------------------------------------------------- |
| It's live. For a timer: its next run uses this version                 | Succeeds                                             |
| The app didn't start, ended at once, or didn't answer its health check | Fails, with the reason. What was live still is       |
| A newer deploy took its place                                          | Succeeds, with a warning                             |
| The environment doesn't deploy what CI publishes, or it's stopped      | Succeeds, with a warning. The release is there       |
| It isn't over after 15 minutes, or msHosting stops answering           | Fails. The deploy goes on: look at it in the console |

## How the app is built

The action builds on GitHub's machine, never on mainset's servers. What it does depends on what's in the
`context` folder.

### With a Dockerfile

It builds your `Dockerfile`. Beyond [what every web service has to do](./01-web-services.md#what-it-has-to-do):

- **At most 1 GB, compressed.** Start from a slim base, and leave the build tools out with a second stage.
- **List `.git` and `.env*` in `.dockerignore`** if you `COPY . .`. What is copied is in the image, and the
  action doesn't look for such files here.
- **Name your program in `CMD`,** not `npm start`: only then can it
  [finish its requests](./01-web-services.md#how-an-app-is-told-to-stop) at a deploy.

### Without a Dockerfile

The files in the folder say what the app is:

| There is                                         | It's built as                                          |
| ------------------------------------------------ | ------------------------------------------------------ |
| A `package.json` with a `start` script           | [A Node.js app](#a-nodejs-app), whatever else is there |
| A `go.mod`                                       | [A Go app](#a-go-app)                                  |
| A `uv.lock`, `poetry.lock` or `requirements.txt` | [A Python app](#a-python-app)                          |

In the container, each runs as a user without special rights. `build-args` are variables while it's built, for what
a page's scripts need to know (`VITE_API_URL=…`). `.git`, your repository's `node_modules` and `.venv`, and what your
`.dockerignore` lists never get into the image.

If a Python or Go app has a `package.json` for its styles and scripts, the action doesn't build those: do it in a
step before it.

Another language, apps that share one lockfile in a folder above, or an app that needs a system package takes a
`Dockerfile`.

#### A Node.js app

`package.json` says what to do:

1. It installs exactly what the lockfile says: `package-lock.json`, `pnpm-lock.yaml` or `yarn.lock`. For
   pnpm, `package.json` needs its exact version: `"packageManager": "pnpm@10.1.0"`. Of Yarn, only version 1
   works.
2. It runs the `build` script, if there is one.
3. It removes the development dependencies, and all `.env` files.
4. In the container, `npm start` runs the app with `NODE_ENV=production`. pnpm and Yarn aren't there, so write
   `npm run …` in your `start` script.

**Which Node.js:** the major version in `.nvmrc`, `.node-version` or `engines.node`, such as `24`. Without one of
them, 26. A name like `lts/*` isn't read, and `>=22` in `engines.node` means 26 or newer.

#### A Python app

A file named `Procfile`, beside your code, says how to start it. For a web service it takes a line that
begins with `web:`

| Your app is made with | A line that works                                   |
| --------------------- | --------------------------------------------------- |
| FastAPI               | `web: uvicorn main:app --host 0.0.0.0 --port $PORT` |
| Django                | `web: gunicorn mysite.wsgi --bind 0.0.0.0:$PORT`    |
| Flask                 | `web: gunicorn app:app --bind 0.0.0.0:$PORT`        |

1. It installs what the first of these files says: `uv.lock`, `poetry.lock`, `requirements.txt`. Development
   dependencies of uv and Poetry are left out. The server, such as gunicorn or uvicorn, has to be among your packages.
2. For Django, it gathers the files of your pages with `collectstatic`, if your settings have a `STATIC_ROOT`.
3. It removes all `.env` files. In the container, the `web` line runs the app.

A worker or a timer needs no `web` line, if its own is the only one:
[a Procfile for a Python worker](./12-workers-and-timers.md#a-procfile-for-a-python-worker).

- **Leave `uv run` and `poetry run` out of the line:** neither is in the container, and your packages' programs are
  found without them.
- **No other line of the `Procfile` runs.** For migrations, set the
  [release command](./01-web-services.md#the-release-command): `python`, `manage.py` and `migrate`, each on a line of
  its own. A `worker` beside `web` is
  [an app of its own](./12-workers-and-timers.md#one-repository-several-apps).
- **Django reads its settings while it's built,** and your variables aren't there yet. If it stops at a missing
  `SECRET_KEY`, give it any other value in `build-args`: `SECRET_KEY=only-for-the-build`. The real one goes in
  [msSecrets](/en/docs/ms-secrets/guides/ms-hosting).
- **Django's `ALLOWED_HOSTS`** needs your app's address and your own domains.
- **A package that has to be compiled doesn't install.** Many have a ready-made version: `psycopg[binary]` in place of
  `psycopg2`. If yours has none, add a `Dockerfile`.

**Which Python:** the version in `.python-version` or `runtime.txt`, or the range in `pyproject.toml`. That's 3.14 if
your range has it, and without a range too.

#### A Go app

It builds the program in the folder with `go.mod`, or the one in its `cmd` folder. If `cmd` has several, add a
`Dockerfile`. The app starts in a copy of your folder, so it can read its templates from there.

- **It starts without arguments.** The [command](./01-web-services.md#the-command) and the
  [release command](./01-web-services.md#the-release-command) can give it some: your program is called `app` there, so
  `app` and `migrate`, each on a line of its own.
- **Packages that need C don't work,** such as `github.com/mattn/go-sqlite3`: add a `Dockerfile`.
- **There's no shell in the container,** only your program, certificates and time zones.

**Which Go:** 1.27, or a newer one if `go.mod` asks for it.

#### `.env` files

None gets into the image, wherever it is and whatever comes after `.env` in its name. The run's log says which
ones were left out.

- **While the app is built, they're there.** So `.env.production` of Vite or Next.js works. Only `.env.local` and
  `.env.*.local` aren't.
- **When it runs, they aren't.** Set plain settings as [variables](./01-web-services.md#variables) in the console,
  and keep passwords and keys in [msSecrets](/en/docs/ms-secrets/guides/ms-hosting), not in the repository. The app
  reads both from its environment, such as `process.env.LOG_LEVEL`.
- **A `start` script with `--env-file=.env` is refused,** because Node.js doesn't start without the file. Write
  `--env-file-if-exists=.env`, and it works on your computer and here. In a `Procfile`, leave `--env-file` out.

## Connecting a repository

An app takes releases from one repository, and one repository can release several apps. You don't have to look anything
up: the first run introduces it.

1. Add the workflow file, and push. The run fails with `release_not_allowed`. If your code isn't ready either, it
   says that too.
2. The app → **CI** shows the repository, for a day after its run.
3. Check that it's yours, choose **Connect**, and confirm with your passkey.
4. Run the job again on GitHub.

> [!WARNING]
> The app's id is in the workflow file, and in a public repository anybody can read that. So a stranger's
> repository can show up here, with a name that looks like yours. Read the owner and the name letter by
> letter: the one you connect can deploy to your app.

Two things are settled as you connect it, and you can change both later in the app → **CI**:

- **The production branch** is the one that the run was on.
- **The workflow file** can be any in the repository, unless you choose **Only this workflow file may deploy**.

You can also connect a repository before its first run: choose **Type it in by hand**. The console then asks
for its number and its owner's, because a name can change hands and a number can't:

```bash
gh api repos/acme/my-shop --jq '.id, .owner.id'
```

It takes an owner of the workspace with a [confirmed email](../03-reference/01-errors.md#who-may-do-it).
While a repository is connected, no other is shown: to have one introduce itself, disconnect the old one
first.

## Who may deploy

A run gets in when all of this is true:

- it's from the repository you connected, by its number and its owner's. A repository that was renamed still
  works. One that has a new owner doesn't, nor does a new repository with the old name;
- it uses the workflow file named in the app → CI. If none is named, any of the repository's may. The file is
  named with its repository, so after renaming that, change it here too;
- for an [environment for visitors](./04-deploys-and-rollbacks.md#environments), it runs on the production
  branch, which the app → CI names too. A run for a pull request never deploys there;
- an owner of the workspace has a confirmed email.

Whoever can push to your production branch can deploy to your visitors. Protect that branch on GitHub.

## Which environment a push goes to

`deploy-to` says where, and the environment has to allow it: the app → **Settings** → **Deploy what CI
publishes**. For the only environment of a new app it's on. When there are several, it's on for those for
trying things, and off for those for visitors.

- **Each push straight to your visitors:** `deploy-to: production`. That's how a new app is set up.
- **`staging` first, then you promote:** [add it](./04-deploys-and-rollbacks.md#environments), and write
  `deploy-to: staging` and `concurrency: deploy-staging`. Turn the setting off for `production`: then only a
  person deploys there.
- **You decide each time:** leave `deploy-to` out, and [deploy the release](./04-deploys-and-rollbacks.md)
  in the console.

## Your own secrets in a workflow

A step that needs a token of another service can get it from msSecrets, with the same kind of proof:
[msSecrets in GitHub Actions](/en/docs/ms-secrets/guides/github-actions).

## Images

Each release is an image in mainset's registry. Only your app's runs can put one there, and you can't deploy
an image from another registry.

- **What stays:** what's live or ran last in each environment, what you pushed in the last day, the last 10
  versions each environment ran, and the app's 10 newest releases.
- **What goes:** everything older. When your images take more than your workspace may store, the older ones
  of those 10 go too. The release stays in the list, marked **Image deleted**, and can't be deployed any more.
  To go back to it, run the workflow for its commit again: that makes a new release.
- **A push is refused** when what has to stay fills your storage alone (`image_storage_limit_reached`), or
  when you pushed enough for a day (`push_limit_reached`): three times your storage, or 2,000
  [manifests](./08-access-and-limits.md#fixed-limits). [How much you have](./08-access-and-limits.md#what-you-get).

To keep images small and pushes quick, copy what changes often last in your `Dockerfile`: a layer that hasn't
changed isn't pushed again.
