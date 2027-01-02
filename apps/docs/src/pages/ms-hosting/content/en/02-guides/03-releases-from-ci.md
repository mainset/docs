---
description: Deploy from GitHub Actions without a key. The workflow file, how the app is built, its image, connecting a repository, and who may deploy.
---

# Releases from CI

A push to GitHub runs your workflow. In it, mainset's deploy action builds the app, publishes it as a
release and deploys it. There's no key to create, store or leak: GitHub signs a token for each run that says
which repository, branch and workflow file it is, and msHosting lets only yours in.

This page is about GitHub Actions. For a project on gitlab.com: [Deploy from GitLab](./19-deploy-from-gitlab.md). Nothing else can deploy, for now.

## The workflow file

This one is for any app but a static site, with a `Dockerfile` or without. Save it as `.github/workflows/deploy.yml`. The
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
    runs-on: ubuntu-24.04 # Intel/AMD, as msHosting's servers are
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

Use an Intel/AMD runner, such as `ubuntu-24.04` or `ubuntu-latest`. On an Arm one (`ubuntu-24.04-arm`) the
build works too, but slowly: the runner has to act as an Intel/AMD processor.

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

### Pull requests

With a second job, each pull request gets a copy of the app at an address of its own:
[Previews of pull requests](./15-previews.md).

### A worker or a timer

The file is the same as for a web service. If one repository is a web service and a worker or a timer too,
[one file deploys them all](./12-workers-and-timers.md#one-repository-several-apps).

## The action's inputs and outputs

| Input        | Notes                                                                                                      |
| ------------ | ---------------------------------------------------------------------------------------------------------- |
| `app-id`     | Required. The app's id (`hap_…`). It isn't a secret                                                        |
| `deploy-to`  | The environment, by its name. Without it the release is only published, and you deploy it in the console   |
| `preview`    | `true` in a job for pull requests, in place of `deploy-to`: [a copy of the app for each](./15-previews.md) |
| `context`    | The folder to build. The repository's root, unless you say otherwise                                       |
| `dockerfile` | The Dockerfile. `Dockerfile` in the context, unless you say otherwise                                      |
| `build-args` | Arguments of the build, a `NAME=value` on each line. **Never a secret:** they can be read from the image   |
| `platforms`  | What to build for. Leave it out: the action asks msHosting                                                 |
| `site-dir`   | The folder of a built static site. Not together with `context`, `dockerfile` or `build-args`               |

All folders are given from the repository's root.

| Output       | What                                                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `url`        | The environment's address, if it has one. It's in the run's summary too. It may need [a password](./15-previews.md#a-password) |
| `release-id` | The release (`rel_…`)                                                                                                          |
| `deploy-id`  | The deploy (`dep_…`), if something was deployed                                                                                |
| `image`      | The image, by its digest                                                                                                       |

The step waits until the deploy is over, 15 minutes at most:

| What happened                                                                                                            | The step                                                    |
| ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| It's live. For a timer: its next run uses this version                                                                   | Succeeds                                                    |
| The app didn't start, ended at once, or didn't answer its health check                                                   | Fails, with the reason. What was live still is              |
| A newer deploy took its place                                                                                            | Succeeds, with a warning                                    |
| The environment doesn't deploy what CI publishes, or it's stopped                                                        | Succeeds, with a warning. The release is there              |
| It isn't production, and [little credit or traffic is left](./08-access-and-limits.md#with-a-tenth-left-only-production) | Succeeds, with a warning. The release is there              |
| A pull request gets no preview                                                                                           | Succeeds, and says [why](./15-previews.md#when-theres-none) |
| It isn't over after 15 minutes, or msHosting stops answering                                                             | Fails. The deploy goes on: look at it in the console        |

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

The files in the folder say what the app is, and it's built from them: Node.js, Bun or Deno, Python, Ruby, PHP, Elixir,
Java or Kotlin, .NET, Go or Rust. [Apps without a Dockerfile](./14-without-a-dockerfile.md) says what has to be there in each language, how
the app is started, and what Rails, Django, Laravel, Symfony and Spring Boot need.

No `.env` file gets into the image: [where its values go](./14-without-a-dockerfile.md#env-files).

## Connecting a repository

An app takes releases from one repository, and one repository can release several apps. There are two ways to connect it, and
runs deploy in the same way after both.

It takes an owner of the workspace with a [confirmed email](./20-when-something-is-refused.md#who-may-do-it), and a passkey.

### With the GitHub App

You sign in to GitHub, and pick the repository from a list. No run has to fail first, and
[pull requests get a comment](./15-previews.md#a-comment-with-the-address) with their preview's address.

1. Sign in to GitHub, and say yes to mainset's app:
   - **For a new app:** **New app** → **GitHub** → **Continue to GitHub**.
   - **For one that is there:** the app → **CI** → **Connect GitHub**.
2. Pick the repository. The list has those that mainset may see and you can push to. If yours is missing, open
   **Choose repositories at GitHub**, and come back: the list is read again by itself.
3. Check the **Production branch**, choose **Create app** or **Connect**, and confirm with your passkey.
4. **Add the workflow** opens GitHub's page for a new file, already filled in. Look at it, and commit it to that branch. The
   commit starts the first run.

A new app and its connection are made together. If one of them can't be, neither is, and nothing has to be cleaned up.

You have half an hour to pick. After that, sign in to GitHub again.

If the console shows neither of the two, connect the repository [without the App](#without-the-github-app).

**A repository isn't in the list?**

- mainset's app isn't on it. At GitHub, under **Choose repositories at GitHub**, you say which ones it may see. In an
  organization, an owner of it may have to agree.
- You can't push to it, or it's archived.
- Your organization asks for its own sign-in (SAML). Sign in to it at `github.com/orgs/<its name>/sso`, then to GitHub from
  the console again.
- You can push to more than 1,000. The list ends there.

The way without the App works for each of them, if you can add the workflow file.

### What the GitHub App may do

GitHub shows what it asks for before you say yes, and that's all it can do, in the repositories you choose:

| It may                                                  | What mainset does with it                                                                                                              |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| See that they're there (**Metadata**, read)             | Shows you the list                                                                                                                     |
| Read and write **pull requests**, with what they change | Writes [one comment](./15-previews.md#a-comment-with-the-address) on those with a preview. It doesn't read what a pull request changes |

It can't read your branches, change a file, start a run or see your secrets. The workflow file is yours: you commit it yourself.

**Your own sign-in** is only for the list. mainset gives that access back to GitHub once you've picked a repository, or after half an
hour, and keeps nothing of it.

**To take the App away again:** GitHub → your picture → **Settings** → **Applications** → **Installed GitHub Apps** →
**Configure**. For an organization it's in the organization's settings, under **GitHub Apps**. The comments stop, and your
deploys go on: GitHub vouches for each run without the App.

### Without the GitHub App

You don't have to look anything up: the first run introduces the repository.

1. Add the workflow file, and push. The run fails with `release_not_allowed`. If your code isn't ready either, it
   says that too.
2. The app → **CI** → **Connect without the GitHub App**, if it's there. You see the repository, for a day after its run.
3. Check that it's yours, choose **Connect**, and confirm with your passkey.
4. Run the job again on GitHub.

> [!WARNING]
> The app's id is in the workflow file, and in a public repository anybody can read that. So a stranger's
> repository can show up here, with a name that looks like yours. Read the owner and the name letter by
> letter: the one you connect can deploy to your app.

You can also connect a repository before its first run: choose **Type it in by hand**. The console then asks
for its number and its owner's, because a name can change hands and a number can't:

```bash
gh api repos/acme/my-shop --jq '.id, .owner.id'
```

While a repository is connected, no other is shown: to have one introduce itself, disconnect the old one
first.

### What you can change later

In the app → **CI**, by hand:

- **The production branch.** With the App you chose it. Without, it's the one that the run was on.
- **The workflow file.** Any in the repository may deploy, unless you name one there. Without the App you can choose
  **Only this workflow file may deploy** as you connect it.

**When you disconnect the repository, or connect another one,** the old one's runs can't release any more, not even one
that is under way. A new production branch or workflow file counts for runs under way too. What is live stays.

The branch and the workflow file leave the comments on pull requests as they are. If you type in another repository, they stop until you
connect GitHub for that one.

## Who may deploy

A run gets in when all of this is true:

- it's from the repository you connected, by its number and its owner's. A repository that was renamed still
  works. One that has a new owner doesn't, nor does a new repository with the old name;
- it uses the workflow file named in the app → CI. If none is named, any of the repository's may. The file is
  named with its repository, so after renaming that, change it here too;
- for an [environment for visitors](./04-deploys-and-rollbacks.md#environments), it runs on the production
  branch, which the app → CI names too. A run for a pull request never deploys there. It can have [a preview](./15-previews.md);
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
- **What was built for a pull request** stays only while its [preview](./15-previews.md) runs it.
- **What goes:** everything older. When your images take more than your workspace may store, the older ones
  of those 10 go too. The release stays in the list, marked **Image deleted**, and can't be deployed any more.
  To go back to it, run the workflow for its commit again: that makes a new release.
- **A push is refused** when what has to stay fills your storage alone (`image_storage_limit_reached`), when
  the month's credit is used up (`not_enough_credit`), or when you pushed enough for a day
  (`push_limit_reached`): three times your storage, or 2,000
  [manifests](./08-access-and-limits.md#fixed-limits). [How much you have](./08-access-and-limits.md#what-you-get).
- **Without credit, 10 tries in 24 hours have to bring something.** When not one layer of them arrives, the next push is
  refused until the 24 hours are over (`unfinished_push_limit_reached`). As soon as one does, you have all 10 again.

To keep images small and pushes quick, copy what changes often last in your `Dockerfile`: a layer that hasn't
changed isn't pushed again.
