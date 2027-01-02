---
description: Deploy from GitLab CI without a key. Connecting a project on gitlab.com, the .gitlab-ci.yml file, what it takes, which pipelines may deploy, and what works with GitHub only.
sidebar:
  order: 3.2
---

# Deploy from GitLab

A push to your project on **gitlab.com** starts a pipeline. In it, mainset's component builds the app, publishes it as a release and deploys
it. There's no key to create, store or leak: GitLab signs a token for each job that says which project and branch it is, and msHosting lets only yours in.

> [!NOTE]
> We open this step by step. If **New app** doesn't show **GitLab** under **Where is your code?**, it isn't open yet.

What an app has to do, and how it's built, is the same as [from GitHub](./03-releases-from-ci.md#how-the-app-is-built).

## Connect your project

It takes an owner of the workspace with a [confirmed email](./20-when-something-is-refused.md#who-may-do-it), and a passkey. An app takes releases from one project, and
one project can release several apps.

### With a sign-in to GitLab

1. Sign in to GitLab, and say yes to mainset:
   - **For a new app:** **New app** → **GitLab** → **Continue to GitLab**.
   - **For one that is there:** the app → **CI** → **Connect GitLab**.
2. Pick the project. The list has those where you're a **Developer or higher**.
3. Check the **Production branch**, choose **Create app** or **Connect**, and confirm with your passkey.
4. Add [the file](#the-file). The console opens GitLab's page for a new one, already filled in. Look at it, and commit it to that branch.
   The commit starts the first pipeline, and that one deploys.

You have half an hour to pick. After that, sign in to GitLab again.

**What you allow, and for how long.** GitLab has no permission for the list of your projects alone. The smallest one with it, `read_api`, lets mainset
read everything you can read there, your code too. mainset reads your username and the list. It gives the permission back right after you pick a
project, or after half an hour. You don't want that? Connect the project without signing in.

> [!WARNING]
> Anyone at GitLab can add you to a project without asking, also to one that is named like yours. So read the whole path of the one you pick:
> whoever may push there decides what runs in your app.

**A project isn't in the list?** You're a Reporter or a Guest in it, or it's archived. Or you have more than 1,000: the list ends there. Connect it
[without signing in](#without-signing-in).

### Without signing in

You don't have to look anything up: the first pipeline introduces the project.

1. Add [the file](#the-file), and push. The pipeline fails with `release_not_allowed`. If your code isn't ready either, it says that too.
2. The app → **CI** shows the project, for a day after its pipeline.
3. Check that it's yours, choose **Connect**, and confirm with your passkey.
4. Run the job again at GitLab.

> [!WARNING]
> The app's id is in the file, and in a public project anybody can read that. So a stranger's project can show up here, with a name
> that looks like yours. Read its whole path letter by letter: the one you connect can deploy to your app.

## The file

Save it as `.gitlab-ci.yml` in the project's root. The console shows it with your app's id filled in. This one is for any app but a static site, with a `Dockerfile` or without:

```yaml
include:
  - component: gitlab.com/mainset/deploy/app@1
    inputs:
      app-id: hap_0123456789abcdef # yours is in the console
      deploy-to: production
      branch: main
```

`@1` is the newest version 1 of the component: fixes reach you by themselves, and nothing that breaks your file. `@1.0.0` always stays that one.

**Your project has a `.gitlab-ci.yml` already?** Add these lines to it. If it has an `include:`, add the component to that list: of two, GitLab reads
only the last one. The component's job is in the stage `deploy`. If your file names its `stages:`, that one has to be among them.

### A static site

A job of your own builds the site, and the component gets the folder:

```yaml
build:
  stage: build
  image: node:26
  rules:
    - if: $CI_PIPELINE_SOURCE =~ /^(push|web|schedule)$/ && $CI_COMMIT_BRANCH == "main"
  script:
    - npm ci
    - npm run build
  artifacts:
    paths: [dist]

include:
  - component: gitlab.com/mainset/deploy/app@1
    inputs:
      app-id: hap_0123456789abcdef # yours is in the console
      deploy-to: production
      branch: main
      site-dir: dist # the folder with index.html
```

Keep it in a job of its own. Then no package that your build installs comes near the token that deploys.

### The component's inputs

| Input        | Notes                                                                                                    |
| ------------ | -------------------------------------------------------------------------------------------------------- |
| `app-id`     | Required. The app's id (`hap_…`). It isn't a secret                                                      |
| `branch`     | Required. The branch that is deployed. Nothing runs for any other                                        |
| `deploy-to`  | The environment, by its name. Without it the release is only published, and you deploy it in the console |
| `context`    | The folder to build. The project's root, unless you say otherwise                                        |
| `dockerfile` | The Dockerfile. `Dockerfile` in the context, unless you say otherwise                                    |
| `build-args` | Arguments of the build, a `NAME=value` on each line. **Never a secret:** they can be read from the image |
| `platforms`  | What to build for. Leave it out: the component asks msHosting                                            |
| `site-dir`   | The folder of a built static site. Not together with `context`, `dockerfile` or `build-args`             |
| `job`        | The job's name, `mainset-deploy`. Two apps in one file need two names                                    |
| `stage`      | The job's stage, `deploy`                                                                                |

All folders are given from the project's root.

### Several apps in one project

Include the component once for each, with a name for each job:

```yaml
include:
  - component: gitlab.com/mainset/deploy/app@1
    inputs:
      app-id: hap_0123456789abcdef
      deploy-to: production
      branch: main
      job: deploy-web
  - component: gitlab.com/mainset/deploy/app@1
    inputs:
      app-id: hap_fedcba9876543210
      deploy-to: production
      branch: main
      job: deploy-worker
```

Connect the project in each app.

### Several pushes in a row

Only one job at a time deploys an app to an environment, and the next one waits. But GitLab starts those that wait in any order, and a push whose tests take
longer comes later. So an older commit can be the last to go live. To have them in their order, say so once, after the first deploy. It takes an
[access token](https://docs.gitlab.com/user/profile/personal_access_tokens/) with the scope `api`, and your project's ID:

```bash
curl --request PUT --header "PRIVATE-TOKEN: $TOKEN" \
  "https://gitlab.com/api/v4/projects/<project ID>/resource_groups/mainset-<app-id>-<deploy-to>?process_mode=oldest_first"
```

### The job and the rest of your pipeline

- **Your `default:` isn't used in it,** nor a `before_script` for every job: whatever ran in there could deploy, too.
- **The jobs after it** get `MAINSET_URL`, `MAINSET_IMAGE`, `MAINSET_RELEASE_ID` and `MAINSET_DEPLOY_ID` as variables.
- **Your Dockerfile begins with a private image?** Its registry's password goes into the project's variable
  [`DOCKER_AUTH_CONFIG`](https://docs.gitlab.com/ci/docker/using_docker_images/#access-an-image-from-a-private-container-registry).
- **GitLab's own runners for Linux have all it needs.** One of yours needs the Docker executor, with `privileged = true` and `"/certs/client"` among its `volumes`.
  Say which one it is beside the `include:`:

```yaml
mainset-deploy:
  tags: [our-runner]
```

## Who may deploy

A pipeline gets in when all of this is true:

- it's from the project you connected, by its number and that of the group it's directly in. A project that was renamed still works. One that
  was moved to another group doesn't: connect it again;
- **a push, a person or a schedule started it.** A merge request, a trigger, GitLab's API or another pipeline can't deploy, not even to an
  environment for trying things;
- the code is the project's own, and not a fork's;
- for an [environment for visitors](./04-deploys-and-rollbacks.md#environments), it runs on the production branch, which the app → **CI** names too;
- an owner of the workspace has a confirmed email.

Whoever can push to your production branch can deploy to your visitors. Protect that branch at GitLab.

GitLab gives a job's variables to programs of its own, where one of them is enough to read the tokens that deploy. Two things keep others away from there:

- **Nobody starts a pipeline with variables of their own:** at GitLab, Settings → CI/CD → Variables → **Minimum role to use pipeline variables** → no one allowed. New groups on gitlab.com have it so.
- **A job that runs other people's code,** such as `npm ci`, has no `artifacts: reports: dotenv`. Its variables would be in every job after it, in this one too.

## How long it may take

The job has **one hour**, from its start until the release is published. A build that takes longer can't be published: make it shorter, for example by
building parts of it less often. The project's own limit doesn't count here. A runner of yours with a shorter one ends the job sooner.

Then the job waits until the deploy is over, and says how it ended.
[What each end means](./03-releases-from-ci.md#the-actions-inputs-and-outputs) is the same as at GitHub.

## What works with GitHub only, for now

- **[Previews](./15-previews.md)** of merge requests, and the comment with their address.
- **[Secrets of msSecrets](/en/docs/ms-secrets/guides/github-actions) in a pipeline.** In your app they work as for everybody.
- **Naming the one file that may deploy.** GitLab's token doesn't say which it was. Any job of the connected project that a push, a person or a schedule started may release.
- **[Starting for free](./18-free-apps.md)** takes a GitHub account. Your code can be at GitLab all the same.

GitLab on a server of your own can't deploy here: only gitlab.com can.

## When something goes wrong

| It says                              | Do this                                                                                                                                                    |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `release_not_allowed`                | On the first pipeline that's expected: [connect the project](#connect-your-project), and run the job again. Later: check [who may deploy](#who-may-deploy) |
| `invalid_ci_token`                   | The job took more than an hour, or its token was used before. Run it again                                                                                 |
| The pipeline has no job of mainset's | It isn't on the branch in `branch`, or something else than a push, a person or a schedule started it                                                       |
| `chosen stage does not exist`        | Your file names its `stages:`. Add `deploy` to them, or give the component one of yours with `stage`                                                       |
| The job's Docker doesn't answer      | It's on a runner of yours that lets no job start Docker. [What it needs](#the-job-and-the-rest-of-your-pipeline)                                           |

The other messages are [the same as at GitHub](./20-when-something-is-refused.md#from-github-actions).
