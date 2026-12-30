---
description: Every error code of msHosting by what you were doing, what asks you to confirm it's you, who may do what, and the rate limits.
---

# Errors and limits

The console says an error in words, and the deploy action prints its code:

```
msHosting refused: access_required — Your workspace can’t run apps yet: ask mainset for access first
```

Look the code up here. In an answer of the API, every error has the same shape:

```json
{
  "error": {
    "code": "app_limit_reached",
    "message": "Your workspace can have up to 5 apps",
    "details": { "limit": 5, "used": 5 }
  }
}
```

Go by `code`: `message` is for people, and may change. Every answer has an `X-Request-Id` header. Give us
that when you report a problem.

What a deploy itself can fail with isn't here, but in
[When a deploy fails](../02-guides/04-deploys-and-rollbacks.md#when-a-deploy-fails).

## From GitHub Actions

| Code                            | Status | What it means, and what to do                                                                                                                                                                                                                                                                  |
| ------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `release_not_allowed`           | 403    | This run may not release this app, or there's no such app. On the first run that's expected: [connect the repository](../02-guides/03-releases-from-ci.md#connecting-a-repository). Later: check [who may deploy](../02-guides/03-releases-from-ci.md#who-may-deploy)                          |
| `access_required`               | 403    | The workspace can't run apps yet: [start for free](../02-guides/18-free-apps.md#start-for-free), or [ask for access](../02-guides/08-access-and-limits.md#ask-for-access)                                                                                                                      |
| `not_a_pull_request`            | 400    | `preview: true` is for a job that runs on `pull_request`. For any other, say `deploy-to`: [the workflow file](../02-guides/15-previews.md#the-workflow-file)                                                                                                                                   |
| `owner_email_not_verified`      | 403    | No owner of the workspace has a confirmed email. Confirm yours in the console, and run the job again                                                                                                                                                                                           |
| `invalid_ci_token`              | 401    | GitHub's token is wrong, too old, or was used before. Run the job again                                                                                                                                                                                                                        |
| `image_storage_limit_reached`   | 403    | The images that have to stay fill your storage. Wait a day, delete an app you don't need, or make the images smaller                                                                                                                                                                           |
| `not_enough_credit`             | 403    | The month's credit is used up, and what is pushed takes credit. New credit comes on the first of the month                                                                                                                                                                                     |
| `push_limit_reached`            | 403    | Your workspace pushed as much as it may in a day. It goes on after midnight UTC. With `limit_mb` it's the megabytes: make your images smaller. With `limit_manifests` it's how many builds there were: build less often                                                                        |
| `unfinished_push_limit_reached` | 403    | Your workspace has no credit, and its workflows began to push 10 times in 24 hours without one layer that arrived. The log of the run says why the push breaks off. Often one layer is too large for the line: split it into several `RUN` or `COPY`. From `possible_at` on you can push again |
| `pull_limit_reached`            | 403    | Your workflows and your [own servers](../02-guides/16-own-server.md#what-it-costs-here) downloaded as many images as they may in a day. It goes on after midnight UTC. `limit_mb` and `used_mb` have the numbers                                                                               |
| `stopped_for_abuse`             | 409    | mainset stopped the app, and it gets no new images: [what to do](../02-guides/09-what-isnt-allowed.md#if-you-think-we-got-it-wrong)                                                                                                                                                            |
| `invalid_registry_credentials`  | 401    | The password for the registry has expired: it's good for an hour. Run the job again                                                                                                                                                                                                            |
| `too_many_at_once`              | 429    | Too many runs asked msHosting at the same moment, or two of your workspace's published at once. Run the job again                                                                                                                                                                              |
| `ci_keys_unavailable`           | 503    | GitHub's keys can't be fetched right now. Run the job again in a few minutes                                                                                                                                                                                                                   |
| `registry_unavailable`          | 503    | The registry doesn't answer. Run the job again in a few minutes                                                                                                                                                                                                                                |
| `too_many_requests`             | 429    | Too many calls in a while: [Rate limits](#rate-limits)                                                                                                                                                                                                                                         |

**The action tries again by itself** after `too_many_at_once`, a 502, 503 or 504, and no answer: four times in all.
If the run still fails, wait a few minutes before you run the job again.

A push of an image can also fail for a minute or so on Sundays at 03:30 UTC, when the registry is cleaned up.
Run the job again.

### What the action says itself

Before it builds anything, it looks at the workflow and at your code. These messages have no error code, and nothing
was built or deployed:

| It says                                                                                              | What to do                                                                                                                                                                                                                 |
| ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `No OIDC token for this job`                                                                         | Add `id-token: write` under `permissions` in the workflow file                                                                                                                                                             |
| `app-id must be`, `deploy-to must be`, `platforms must be`, `build-args must be`                     | An input isn't written as it should be: [the inputs](../02-guides/03-releases-from-ci.md#the-actions-inputs-and-outputs)                                                                                                   |
| `preview is for jobs that run on pull_request`                                                       | Leave `preview` out of this job, or run it on `pull_request`: [the workflow file](../02-guides/15-previews.md#the-workflow-file)                                                                                           |
| `site-dir is deployed as it is: leave out …`                                                         | A static site takes no `context`, `dockerfile` or `build-args`                                                                                                                                                             |
| `Nothing is in …`                                                                                    | Get your code first, in a step with `actions/checkout`                                                                                                                                                                     |
| `Nothing in … says how to build it`                                                                  | Say with `context` where the app is. For a static site, give its folder as `site-dir`                                                                                                                                      |
| `package.json has no start script`                                                                   | Add one, such as `"start": "node server.js"`                                                                                                                                                                               |
| `The start script needs a .env file`                                                                 | Write `--env-file-if-exists` in place of `--env-file`, and set the variables in the console: [`.env` files](../02-guides/14-without-a-dockerfile.md#env-files)                                                             |
| `The start script runs pnpm`                                                                         | Write `npm run` in its place: it runs the same scripts                                                                                                                                                                     |
| `No lockfile in …`                                                                                   | Run `npm install` there, and commit the `package-lock.json` it writes. If several apps share one in a folder above, add a `Dockerfile`                                                                                     |
| `package.json doesn’t say which pnpm`                                                                | Add `"packageManager": "pnpm@10.1.0"`, with the version `pnpm --version` prints                                                                                                                                            |
| `Only Yarn 1 works without a Dockerfile`                                                             | Add a `Dockerfile`, or change to npm or pnpm                                                                                                                                                                               |
| `Nothing in … says which packages the app needs`, or `gems`, or `versions of its packages`           | The lockfile isn't there. The message has the command that writes it: run that, and commit the file. [What each language needs](../02-guides/14-without-a-dockerfile.md)                                                   |
| `Nothing says how to start the app`                                                                  | Add a [`Procfile`](../02-guides/14-without-a-dockerfile.md#the-procfile) with a `web:` line, or [a worker's or a timer's](../02-guides/12-workers-and-timers.md#a-procfile-for-a-worker). The message has one that may fit |
| `The Procfile has …, and nothing says which of them this app is`                                     | It has several lines, and none is `web`. Name the one to start `web`. The others can be [apps of their own](../02-guides/12-workers-and-timers.md#one-repository-several-apps)                                             |
| `The Procfile’s … line starts uv`, or `poetry`                                                       | Leave `uv run` out of the line: your packages' programs are found without it                                                                                                                                               |
| `The Procfile’s … line needs a .env file`                                                            | Leave `--env-file` out, and set the variables in the console                                                                                                                                                               |
| `No program to build`                                                                                | The folder has the language's file, but no program beside it. Say with `context` where the program is, or add a `Dockerfile`                                                                                               |
| `Several programs are in cmd`, `Cargo.toml has several programs`, `Several projects start something` | An app is one program. The message says what to name, or where. Else add a `Dockerfile`                                                                                                                                    |
| `The build made … jars that could be the app`                                                        | It has to be one that starts by itself: [Java](../02-guides/14-without-a-dockerfile.md#java-and-kotlin). Leave the others out of the build, or add a `Dockerfile`                                                          |
| `composer.json asks for PHP …`                                                                       | Only PHP 8 works without a `Dockerfile`                                                                                                                                                                                    |
| `PHP has no extension …`                                                                             | Something in `composer.json` or in a package needs it. [The ones there are](../02-guides/14-without-a-dockerfile.md#php). For another one, add a `Dockerfile`                                                              |
| `The project doesn’t say which .NET it’s for`                                                        | It needs a `TargetFramework` such as `net10.0`. .NET Framework (`net48`) runs on Windows only                                                                                                                              |
| `site-dir isn't a folder`, `site-dir is empty`                                                       | Build the site in a step before this one, and check which folder it writes to                                                                                                                                              |
| `site-dir has a package.json`, or `node_modules` or `.git`                                           | That's your project. Give the folder your build makes, such as `dist`, `build` or `out`                                                                                                                                    |
| `site-dir has files that anybody could read on your site`                                            | It names a `.env…` or a `.git`. Take them out of the folder your build copies them from, such as `public`, or delete them in a step before this one                                                                        |
| `site-dir has a link`                                                                                | Put a copy of the file there instead                                                                                                                                                                                       |
| `This runner has no Docker with buildx`                                                              | Use GitHub's own Linux runner: `runs-on: ubuntu-24.04`                                                                                                                                                                     |

And later:

| It says                                                        | What to do                                                                                                                       |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `The image couldn't be built and pushed`                       | Docker says why in the lines above it: a step of your build failed, or the push was refused                                      |
| `The deploy to … failed`                                       | It gives the reason: [When a deploy fails](../02-guides/04-deploys-and-rollbacks.md#when-a-deploy-fails). What was live still is |
| `The deploy isn’t over, and this step doesn’t wait any longer` | The deploy goes on. See in the console how it ends                                                                               |

## The image

| Code                           | Status | What it means, and what to do                                                                                                                                                                                                                                                |
| ------------------------------ | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `image_too_large`              | 400    | More than 1 GB, compressed. Start from a slim base, and leave the build tools out with a second stage                                                                                                                                                                        |
| `image_platform_not_supported` | 400    | It's for another processor. Leave the action's `platforms` out, or build for `linux/amd64`. For [your own server](../02-guides/16-own-server.md#what-to-rent), build for the one it has                                                                                      |
| `image_platform_unknown`       | 400    | It doesn't say which processor it's for. Build it with the deploy action                                                                                                                                                                                                     |
| `image_not_supported`          | 400    | It isn't an image that can run, or it has more than 300 layers, those for all its processors together: then put commands that belong together in one `RUN`. If the message is about its manifest, build it again with the deploy action, and change nothing in it afterwards |
| `image_size_wrong`             | 400    | The image says of one of its layers that it's bigger or smaller than it is. Build it again with the deploy action                                                                                                                                                            |
| `image_not_found`              | 400    | It isn't in the registry. Run the job again                                                                                                                                                                                                                                  |
| `image_not_allowed`            | 400    | It isn't from this app's own place in mainset's registry. Images from elsewhere can't be deployed                                                                                                                                                                            |
| `release_image_deleted`        | 409    | The release's image is gone, [as old ones are](../02-guides/03-releases-from-ci.md#images). Deploy a newer one, or run the job for that commit again                                                                                                                         |

## Deploying and starting

| Code                        | Status | What it means, and what to do                                                                                                                                                                                                                                                                              |
| --------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `memory_limit_reached`      | 403    | All that runs together would need more memory than your workspace has. Pick a smaller size, or stop something. `limit_mb`, `used_mb` and `needed_mb` have the numbers                                                                                                                                      |
| `not_enough_credit`         | 403    | The credit that's left wouldn't last a day at this size. A [preview](../02-guides/15-previews.md#when-it-ends) is refused when less than a tenth of the month's credit or traffic is left. New credit comes on the first of the month                                                                      |
| `environment_stopped`       | 409    | It's stopped. `reasons` says by whom: `owner` (someone in your workspace), `budget` (credit or traffic), `free_hours` ([the month's hours](../02-guides/18-free-apps.md#the-months-hours-and-traffic) of free apps), `abuse` or `access` (mainset)                                                         |
| `not_in_free`               | 403    | [A free workspace can't run it](../02-guides/18-free-apps.md#what-isnt-in-it). `reason` says why: `kind` (a worker or a timer), `size`, `copies`, `preview`, `web_services` or `static_sites` (there are as many as may be: `limit` and `used`). Stop another one, set size XS and one copy, or add credit |
| `free_apps_off`             | 403    | No free app can be started right now. What runs goes on, and can get a new version                                                                                                                                                                                                                         |
| `new_address_limit_reached` | 429    | A free workspace gets [14 new addresses in 24 hours](../02-guides/18-free-apps.md#what-you-get), and this environment has none yet. From `possible_at` on it can have one: run the job again then. With credit there's no such limit                                                                       |
| `nothing_to_promote`        | 409    | Nothing is live in the environment you promote from                                                                                                                                                                                                                                                        |
| `server_removed`            | 409    | [The server](../02-guides/16-own-server.md#remove-it) it was set to run on is removed. Choose in its **Settings** where it runs, and try again                                                                                                                                                             |
| `app_runs_nothing`          | 400    | A static site has no program, so it has no **Logs**                                                                                                                                                                                                                                                        |
| `too_many_words`            | 400    | You looked for more than 10 words in **Logs**                                                                                                                                                                                                                                                              |
| `workspace_closing`         | 403    | An owner is [closing the workspace](../../../../workspace/content/en/03-close.md#keep-it-after-all). Nothing is deployed or changed until an owner keeps it                                                                                                                                                |
| `account_closing`           | 403    | Your account is [being deleted](../../../../workspace/content/en/03-close.md#delete-your-account). Keep it first                                                                                                                                                                                           |
| `budget_check_unavailable`  | 503    | mainset can't check budgets right now, so nothing new starts. What runs goes on. Try again in a few minutes                                                                                                                                                                                                |

## Timers

About [a timer and its runs](../02-guides/12-workers-and-timers.md#a-timer):

| Code                | Status | What it means, and what to do                                                                                                                                                                         |
| ------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `invalid_schedule`  | 400    | The [schedule](../02-guides/12-workers-and-timers.md#the-schedule) can't be read, comes more often than every 5 minutes, or names a day that never comes, such as 30 February. The message says which |
| `invalid_time_zone` | 400    | Give the time zone's name, such as `Europe/Kyiv` or `UTC`                                                                                                                                             |
| `nothing_deployed`  | 409    | It can't run before something is deployed. Deploy a release first                                                                                                                                     |
| `run_under_way`     | 409    | A run is on its way, and there are never two at once. Wait for its end, or cancel it                                                                                                                  |
| `run_ended`         | 409    | The run is over, so it can't be canceled                                                                                                                                                              |
| `not_a_timer`       | 400    | Only a timer has runs                                                                                                                                                                                 |

How a run itself can fail: [What happened](../02-guides/12-workers-and-timers.md#what-happened).

## Apps and settings

| Code                                        | Status   | What it means, and what to do                                                                                                                                                                                                                     |
| ------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `invalid_app_name`                          | 400      | A name has 1 to 40 lowercase letters and digits, with hyphens between them                                                                                                                                                                        |
| `app_name_taken`                            | 409      | Your workspace has an app with this name                                                                                                                                                                                                          |
| `app_limit_reached`                         | 403      | Your workspace has as many apps as it may. Delete one, or [ask for more](../02-guides/08-access-and-limits.md#what-you-get)                                                                                                                       |
| `apps_not_available`                        | 403      | New apps can't be created right now. Try again later                                                                                                                                                                                              |
| `size_required`                             | 400      | Pick one of the [six sizes](../02-guides/07-sizes-and-usage.md#sizes)                                                                                                                                                                             |
| `too_many_copies`                           | 400      | So many [copies](../02-guides/13-several-copies.md#how-to-get-them) of this size would have more than 8 GB of memory together. `max_copies` says how many can be, and `field` which number is too high: `copies`, or `copies_max` for the highest |
| `copies_max_too_low`                        | 400      | The highest number of [copies](../02-guides/13-several-copies.md#more-while-its-busy) is less than the lowest, which `copies` says                                                                                                                |
| `setting_not_available`                     | 400      | This kind of app has no such setting, such as a port for a worker. `field` says which setting, and `kind` which kind                                                                                                                              |
| `invalid_ci_binding`                        | 400      | The repository, its numbers, the workflow file or the branch isn't written as it should be. `field` says which                                                                                                                                    |
| `github_unavailable`                        | 503      | GitHub doesn't answer, and no repository was connected. Try again in a minute                                                                                                                                                                     |
| `github_sign_in_ended`, `sign_in_not_found` | 410, 404 | A sign-in to GitHub is good for half an hour and for one repository. [Connect GitHub](../02-guides/03-releases-from-ci.md#with-the-github-app) again                                                                                              |
| `repository_not_found`                      | 404      | mainset may not see this repository at GitHub, or you can't push to it: [why it isn't in the list](../02-guides/03-releases-from-ci.md#with-the-github-app)                                                                                       |
| `github_app_off`                            | 404      | You can't connect GitHub here. Connect the repository [without the App](../02-guides/03-releases-from-ci.md#without-the-github-app)                                                                                                               |
| `email_not_verified`                        | 403      | Confirm your own email first: open the link we sent you                                                                                                                                                                                           |
| `output_limit_reached`                      | 429      | Your workspace read 500 MB of [what its apps print](../02-guides/01-web-services.md#what-your-app-prints) today. `retry_after_seconds` says how long it is until midnight UTC                                                                     |
| `stopped_for_abuse`                         | 409      | mainset stopped one of your apps. Until that's settled it can't be deleted, and you can't create another app or environment: [what to do](../02-guides/09-what-isnt-allowed.md#if-you-think-we-got-it-wrong)                                      |

## Environments

[What they are](../02-guides/04-deploys-and-rollbacks.md#environments).

| Code                        | Status | What it means, and what to do                                                                                                   |
| --------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------- |
| `environment_not_found`     | 404    | The app has no environment of this name. Compare `deploy-to` in the workflow file with the names in the console                 |
| `invalid_environment_name`  | 400    | A name has 1 to 20 lowercase letters and digits, with hyphens between them                                                      |
| `environment_name_reserved` | 400    | `pr-` and a number is what a pull request's [preview](../02-guides/15-previews.md) is called. Pick another name                 |
| `environment_tier_required` | 400    | Your workspace doesn't have this name yet. Say what it's for: `tier` is `prod` (for visitors) or `non_prod` (for trying things) |
| `environment_tier_mismatch` | 409    | Your workspace has this name for the other thing, which `tier` says. Pick another name                                          |
| `environment_exists`        | 409    | The app has one of this name                                                                                                    |
| `environment_name_taken`    | 409    | Your workspace has this name in its list                                                                                        |
| `environment_limit_reached` | 403    | An app can have 5, and a workspace 20 names. `limit` says which it was                                                          |
| `environment_in_use`        | 409    | Apps use this name, `apps` of them. Delete the environment in each first                                                        |
| `last_environment`          | 409    | It's the app's only one. Delete the app instead                                                                                 |

## Previews

[How they work](../02-guides/15-previews.md).

| Code                      | Status | What it means, and what to do                                                                                                                           |
| ------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `previews_need_non_prod`  | 409    | This environment is for visitors, and code nobody has reviewed never gets its secrets. Turn previews on for one that's for trying things                |
| `previews_elsewhere`      | 409    | Another environment of the app has them, which `environment` names. Turn them off there first                                                           |
| `preview_has_no_settings` | 409    | A preview has the settings, variables, secrets and password of the environment it's a copy of. Change them there. What it prints goes to no log service |
| `release_of_a_preview`    | 409    | This version was built for a pull request, and runs only in its preview. Merge the pull request, and deploy what your workflow publishes then           |

About [their password](../02-guides/15-previews.md#a-password):

| Code                      | Status | What it means, and what to do                                                                                                                       |
| ------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `password_needs_non_prod` | 409    | This environment is for visitors, and they would have nobody to ask for a password. Turn one on where you try things                                |
| `password_changed`        | 409    | Somebody else turned it on or off, or got another one, since you opened the page. Nothing was changed. Look at what there is now, then decide again |
| `password_not_available`  | 403    | The apps of this workspace can't have a password                                                                                                    |
| `app_has_no_address`      | 400    | A [worker or a timer](../02-guides/12-workers-and-timers.md) can't have one: nobody can open it                                                     |

About [a log service](../02-guides/17-log-service.md):

| Code                            | Status | What it means, and what to do                                                                                                                                                                                                                                                                        |
| ------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `log_address_not_allowed`       | 400    | Nothing can be sent to this address, and `reason` says why. `not_https`: it has to begin with `https://`. `has_credentials`: put the name and the password into a header. `private`: it's in a private network. `ours`: it's mainset's own, or an app's that runs here. `port`: this one is for mail |
| `log_header_not_allowed`        | 400    | `name` says which header, and `reason` why. `ours`: we set it ourselves, so leave it out. `twice`: it's there two times                                                                                                                                                                              |
| `log_destination_changed`       | 409    | Somebody else changed it since you opened the page. Nothing of yours was saved. Look at what is there now, then decide again                                                                                                                                                                         |
| `app_prints_nothing`            | 400    | A static site runs no program, so there's nothing to send                                                                                                                                                                                                                                            |
| `log_destination_not_available` | 403    | The apps of this workspace can't send what they print                                                                                                                                                                                                                                                |

## Domains

About [your own domain](../02-guides/11-your-own-domain.md):

| Code                                             | Status | What it means, and what to do                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `invalid_host`                                   | 400    | Give a whole name, such as `shop.acme.com`: without `https://`, without anything after it, and no wildcard (`*.acme.com`)                                                                                                                                                                                       |
| `app_has_no_address`                             | 400    | A [worker or a timer](../02-guides/12-workers-and-timers.md) can't have a domain: nobody can reach it                                                                                                                                                                                                           |
| `domain_reserved`                                | 400    | It's one of mainset's own names, or under one. Give a domain of yours                                                                                                                                                                                                                                           |
| `domain_exists`                                  | 409    | This environment has it already                                                                                                                                                                                                                                                                                 |
| `domain_limit_reached`                           | 403    | Your workspace has as many as it may. Remove one, or [ask for more](../02-guides/08-access-and-limits.md#what-you-get). With `limit` 0 it's [free](../02-guides/18-free-apps.md#what-isnt-in-it), and has none. In all products together it's [50](../../../../workspace/content/en/01-domains.md#good-to-know) |
| `public_suffix`                                  | 400    | It's only an ending that many share, such as `co.uk`. Give your whole domain                                                                                                                                                                                                                                    |
| `host_in_use`                                    | 409    | Your workspace's email uses this name. Take another one, or remove it there                                                                                                                                                                                                                                     |
| `domain_removing`                                | 409    | Your workspace is giving this domain up right now. Try again in a minute or two                                                                                                                                                                                                                                 |
| `email_not_verified`, `owner_email_not_verified` | 403    | A new domain takes a confirmed email address: yours, and an owner's. We write there when something is wrong with the domain                                                                                                                                                                                     |
| `domain_not_found`                               | 404    | Somebody removed it. Load the page again                                                                                                                                                                                                                                                                        |
| `custom_domains_not_available`                   | 404    | Domains of your own aren't possible here right now                                                                                                                                                                                                                                                              |
| `stopped_for_abuse`                              | 409    | mainset stopped one of your apps. Until that's settled you can't add a domain: [what to do](../02-guides/09-what-isnt-allowed.md#if-you-think-we-got-it-wrong)                                                                                                                                                  |

## Servers of your own

About [your own server](../02-guides/16-own-server.md). What the command says on the server itself is
[there](../02-guides/16-own-server.md#when-it-cant-be-connected).

| Code                                       | Status | What it means, and what to do                                                                                                                                      |
| ------------------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `own_servers_not_available`                | 403    | Your workspace can't have servers of its own yet: we open this step by step                                                                                        |
| `requirements_not_met`                     | 409    | Nobody has accepted the terms of service yet, or there's a new version. An owner does it in **msHosting** → **Settings** → **Terms**                               |
| `server_limit_reached`                     | 403    | A workspace can have 3. Remove one first                                                                                                                           |
| `server_too_small`                         | 400    | It has less than 2 GB of memory                                                                                                                                    |
| `ipv4_needed`                              | 400    | The server called us over IPv6, or from a private network. It needs an IPv4 address of its own                                                                     |
| `join_token_invalid`                       | 401    | The command is older than an hour, was used, or was taken back. Make a new one                                                                                     |
| `server_already_connected`                 | 409    | This server is connected already, or was. Run `sudo remove-hosting-server` there, then a new command                                                               |
| `own_servers_release_missing`              | 503    | mainset has no software for your server to give out right now. Try again later, and tell us if it stays                                                            |
| `server_not_found`, `join_token_not_found` | 404    | Somebody removed it. Load the page again                                                                                                                           |
| `invalid_server_name`                      | 400    | A name has 1 to 40 lowercase letters and digits, with hyphens between them                                                                                         |
| `server_name_taken`                        | 409    | A server of your workspace has this name                                                                                                                           |
| `server_in_use`                            | 409    | Apps still run there, which `environments` lists. Move them, or stop them. If the server is gone for good, wait until nobody has heard from it for 10 minutes      |
| `domain_not_proven`                        | 409    | Nothing proves yet that the domain for [previews](../02-guides/16-own-server.md#previews) is yours. `records` has what to add                                      |
| `previews_domain_not_pointing`             | 409    | The record for [previews](../02-guides/16-own-server.md#previews) isn't there yet, or there's a second one. `records` has the one to add                           |
| `dns_unavailable`                          | 409    | DNS doesn't answer for this name right now. Try again in a minute                                                                                                  |
| `stopped_for_abuse`                        | 409    | mainset stopped one of your apps. Until that's settled you can't connect a server: [what to do](../02-guides/09-what-isnt-allowed.md#if-you-think-we-got-it-wrong) |

## Variables

| Code                     | Status | What it means, and what to do                                                                      |
| ------------------------ | ------ | -------------------------------------------------------------------------------------------------- |
| `invalid_variable_name`  | 400    | A name has upper-case letters, digits and underscores, and doesn't begin with a digit              |
| `reserved_variable_name` | 400    | `PORT` and names that begin with `HOSTING_` are msHosting's own                                    |
| `value_too_long`         | 400    | More than 32,768 characters                                                                        |
| `variable_conflict`      | 409    | The environment has this name already, from a variable, a secret or a database. `names` lists them |
| `variable_limit_reached` | 403    | An environment can have 200 names, with its secrets and databases                                  |
| `use_secret_groups`      | 400    | A variable can't be secret. Put the value in [msSecrets](/en/docs/ms-secrets/guides/ms-hosting)    |

## Databases

| Code                       | Status | What it means, and what to do                                                                                                                             |
| -------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `access_required`          | 403    | A workspace needs access before it can connect one, or [free apps](../02-guides/18-free-apps.md), or [a server of its own](../02-guides/16-own-server.md) |
| `database_url_invalid`     | 400    | msHosting can't read the URL, usually because of a [special character in the password](../02-guides/05-databases.md#which-urls-are-refused)               |
| `database_url_unreachable` | 400    | An app can't get to [an address like this](../02-guides/05-databases.md#which-urls-are-refused)                                                           |
| `database_engine_differs`  | 400    | The new URL is of another kind of database. Connect it as a new one                                                                                       |
| `invalid_database_name`    | 400    | A name has 1 to 40 lowercase letters and digits, with hyphens between them                                                                                |
| `database_name_taken`      | 409    | Your workspace has a database with this name                                                                                                              |
| `database_attached`        | 409    | Detach it first                                                                                                                                           |
| `app_runs_nothing`         | 400    | A static site can't have a database: it's only files. Web services, workers and timers can                                                                |
| `database_limit_reached`   | 403    | A workspace can have 20                                                                                                                                   |
| `databases_not_available`  | 403    | mainset doesn't run databases for you. Connect one you have                                                                                               |
| `database_not_ready`       | 409    | It's still being created, or [couldn't be set up](../02-guides/05-databases.md#when-it-couldnt-be-set-up)                                                 |
| `supabase_sign_in_ended`   | 404    | A sign-in to Supabase lasts 15 minutes, and is good for one database. Sign in again                                                                       |
| `supabase_refused`         | 400    | Supabase said no to the project. `supabase_message` has its own words, such as that your plan has no room for another                                     |
| `supabase_unavailable`     | 503    | Supabase doesn't answer, and nothing was created. Try again in a minute                                                                                   |
| `supabase_not_available`   | 404    | You can't sign in to Supabase here. Connect the database by its URL                                                                                       |

## Starting for free

About [the way in](../02-guides/18-free-apps.md#start-for-free):

| Code                                        | Status   | What it means, and what to do                                                                                                                                               |
| ------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `free_apps_off`                             | 404      | Free apps aren't open here right now. [Ask for access](../02-guides/08-access-and-limits.md#ask-for-access)                                                                 |
| `requirements_not_met`                      | 409      | Something is missing. `missing` says what: `confirmed_email`, `terms_accepted` or `github_account`                                                                          |
| `email_not_verified`                        | 403      | Confirm your own email first: open the link we sent you                                                                                                                     |
| `github_account_too_new`                    | 403      | The GitHub account has to be 90 days old. `old_enough_on` is the day from which you can try again. Or [ask for access](../02-guides/08-access-and-limits.md#ask-for-access) |
| `github_account_in_use`                     | 409      | This GitHub account can't be used: each one gives free apps to one workspace, and after that one is closed not before the next month                                        |
| `bot_check_failed`                          | 403      | The check that you're a person didn't work. Try again there: you don't have to sign in to GitHub once more                                                                  |
| `sign_in_not_found`, `github_sign_in_ended` | 404, 410 | The sign-in to GitHub took too long, or you signed in for something else meanwhile. Sign in again                                                                           |
| `github_unavailable`                        | 503      | GitHub doesn't answer. Try again in a minute                                                                                                                                |
| `github_app_off`                            | 404      | You can't sign in to GitHub here right now. Try again later                                                                                                                 |
| `access_removed`                            | 409      | mainset took this workspace's access back. Write to [contact@mainset.io](mailto:contact@mainset.io)                                                                         |
| `conflict`                                  | 409      | Your workspace is free already, or it has access. Load the page again                                                                                                       |
| `too_many_requests`                         | 429      | You tried 20 times within an hour. Wait as long as `retry_after_seconds` says                                                                                               |

What can go wrong later is in [Deploying and starting](#deploying-and-starting).

## Access and usage

| Code                   | Status | What it means, and what to do                                                                                  |
| ---------------------- | ------ | -------------------------------------------------------------------------------------------------------------- |
| `requirements_not_met` | 409    | Something is missing before you can ask for access. `missing` says what: `confirmed_email` or `terms_accepted` |
| `terms_changed`        | 409    | There's a new version of the terms. Load the page again, and read them                                         |
| `conflict`             | 409    | Someone changed it just now, or your request is waiting already. Load the page again                           |
| `limit_over_credit`    | 400    | Your own limit can't be more than the month's credit                                                           |

## Reporting an app

The [form for reports](../02-guides/09-what-isnt-allowed.md#report-an-app) can answer:

| Code               | Status | What it means, and what to do                                                                                                                                                  |
| ------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `not_hosted_here`  | 400    | It isn't the address of an app that runs here. For anything else about mainset, write to [abuse@mainset.io](mailto:abuse@mainset.io)                                           |
| `invalid_host`     | 400    | It isn't an address. Copy it from the browser, such as `https://shop-x7k2p9qd.mset.to/login`                                                                                   |
| `reported_often`   | 429    | Many people reported this address in the last hour, and a person at mainset was told. Do you know something new about it? Write to [abuse@mainset.io](mailto:abuse@mainset.io) |
| `bot_check_failed` | 403    | The check that a person is writing didn't work. Load the page again, and send it once more                                                                                     |

## Signing in, and what you may do

| Code                                     | Status | What it means, and what to do                                       |
| ---------------------------------------- | ------ | ------------------------------------------------------------------- |
| `access_token_required`, `invalid_token` | 401    | Sign in again                                                       |
| `step_up_required`                       | 401    | [Confirm it's you](#confirming-its-you). The console asks by itself |
| `permission_denied`                      | 403    | Your role can't do this: [who may do what](#who-may-do-it)          |
| `workspace_not_found`                    | 404    | There's no such workspace, or you aren't in it                      |
| `product_not_available`                  | 404    | msHosting isn't there for this workspace                            |

## Anything

| Code                                                                                                                                           | Status | What it means, and what to do                                                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app_not_found`, `environment_not_found`, `release_not_found`, `deploy_not_found`, `run_not_found`, `variable_not_found`, `database_not_found` | 404    | It isn't there, or it isn't your workspace's                                                                                                          |
| `validation_failed`                                                                                                                            | 400    | Some fields aren't valid. `issues` lists them                                                                                                         |
| `invalid_json`, `invalid_request`, `invalid_url`                                                                                               | 400    | The request can't be read                                                                                                                             |
| `payload_too_large`                                                                                                                            | 413    | The request is too big                                                                                                                                |
| `invalid_cursor`                                                                                                                               | 400    | This part of a list isn't there any more. Load the list again                                                                                         |
| `invalid_period`                                                                                                                               | 400    | A period of [usage](../02-guides/07-sizes-and-usage.md#this-months-usage) has 366 days at most, and its end isn't before its start                    |
| `too_many_requests`                                                                                                                            | 429    | See [Rate limits](#rate-limits). `Retry-After` and `retry_after_seconds` say how long to wait. When you ask for access: less than 24 hours after a no |
| `too_many_at_once`                                                                                                                             | 429    | Too many requests at the same moment. Wait as long as `Retry-After` says, and try again                                                               |
| `internal_error`                                                                                                                               | 500    | Something broke on our side. Try again, and tell us if it stays                                                                                       |
| `auth_unavailable`, `secrets_unavailable`                                                                                                      | 503    | A part of mainset doesn't answer right now. Running apps aren't affected. Try again soon                                                              |

What msSecrets answers is in [its own list](/en/docs/ms-secrets/reference/errors).

## Who may do it

| Action                                                                                                        | Owner | Member |
| ------------------------------------------------------------------------------------------------------------- | :---: | :----: |
| See everything                                                                                                |   ✓   |   ✓    |
| Deploy, roll back, promote, stop, start; run a timer now, cancel a run                                        |   ✓   |   ✓    |
| Create, rename and delete apps; change settings, sizes, variables and domains                                 |   ✓   |        |
| Connect a repository, connect and attach databases                                                            |   ✓   |        |
| Send what an app prints to [a log service](../02-guides/17-log-service.md)                                    |   ✓   |        |
| Connect, rename and remove [servers of your own](../02-guides/16-own-server.md), and choose where an app runs |   ✓   |        |
| Start for free, ask for access, accept the terms, set a limit of your own                                     |   ✓   |        |

**A confirmed email** is needed to connect a repository, a server or a log service, to start for free, and to ask for access. Releases from
GitHub Actions, and sending to a log service, work only while at least one owner has one.

### Confirming it's you

Some actions ask for your passkey, or a recovery code, even though you're signed in. A confirmation lasts 5
minutes, and is for one workspace. So [add a passkey](/en/docs/ms-secrets/guides/passkeys-and-step-up) before you
start.

| Asks for it                                                                                                                                                              | Doesn't                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| In an environment for visitors: deploy, roll back, promote, stop, start, run a timer now, cancel a run, change the size, a setting or a variable, add or remove a domain | The same in one for trying things                                   |
| Connect a repository, disconnect it, turn on [previews](../02-guides/15-previews.md)                                                                                     | Create or rename an app                                             |
| Send what an app prints to [a log service](../02-guides/17-log-service.md), or change the address or key, in any environment                                             | Turn it off, or try again                                           |
| Delete an app, or any environment but a preview                                                                                                                          | Accept new terms                                                    |
| Connect, create, change, attach, detach or delete a database                                                                                                             | Look at anything                                                    |
| Ask for access, set a limit of your own                                                                                                                                  |                                                                     |
| Connect or remove a [server of your own](../02-guides/16-own-server.md), choose where an app runs, in any environment                                                    | Rename a server, give it a domain for previews, take back a command |

Your role is looked at first: nobody is asked for a passkey for something they may not do anyway.

## Rate limits

| What                                                                                                     | Limit                                                                                                                                     |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Changes in the console                                                                                   | 120 in 15 minutes, for each person                                                                                                        |
| Deploys from GitHub Actions                                                                              | 60 in 15 minutes, for each repository                                                                                                     |
| Readings of, and searches in, [what apps print](../02-guides/01-web-services.md#what-your-app-prints)    | 300 in 15 minutes, for each workspace                                                                                                     |
| Adding a domain, and looking at one again                                                                | 60 in 15 minutes, for each workspace                                                                                                      |
| Lists of your repositories at GitHub, and picking one                                                    | 40 in 15 minutes, for each person                                                                                                         |
| Tries to start for free                                                                                  | 20 an hour, for each person                                                                                                               |
| Releases from GitHub Actions, and calls that were refused                                                | 120 in 15 minutes, for each IP address                                                                                                    |
| Changes of [a password](../02-guides/15-previews.md#a-password): on, off, another one, and trying again  | 5 an hour, for each environment                                                                                                           |
| Changes of the number of [copies](../02-guides/13-several-copies.md), and trying again                   | 10 an hour, for each environment. For a workspace 30 an hour that [may cut WebSockets](../02-guides/13-several-copies.md#how-to-get-them) |
| Changes of [a log service](../02-guides/17-log-service.md): on, another address or key, and trying again | 10 an hour, for each environment. Turning it off is never refused                                                                         |
| Reports of an app                                                                                        | 10 an hour, for each IP address                                                                                                           |

What a workspace and an app can have:
[Access and limits](../02-guides/08-access-and-limits.md#fixed-limits).
