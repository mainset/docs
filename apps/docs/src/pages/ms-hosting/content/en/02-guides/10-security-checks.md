---
description: What mainset looks for in the version of your app that's live, what you see of it, how to fix known vulnerabilities, what isn't found, and who sees what.
---

# Security checks

mainset looks through the image of each version that's live, for two things:

| Looks for             | What that is                                                           | Who sees what is found                   |
| --------------------- | ---------------------------------------------------------------------- | ---------------------------------------- |
| Known vulnerabilities | Packages in the image with a mistake that is publicly known            | Everybody in the workspace               |
| Malware and miners    | Files that are known to do harm, and programs that mine cryptocurrency | [People at mainset](#malware-and-miners) |

There's nothing to set up, and nothing to pay. **Nothing is stopped by a check alone.**

## When

| What                                  | When                                        |
| ------------------------------------- | ------------------------------------------- |
| A new version                         | Usually a few minutes after it goes live    |
| Its packages, for new vulnerabilities | Each day                                    |
| Its files, for new malware            | Each week                                   |
| A check that failed                   | Again by itself, within a day at the latest |

So a version that had nothing yesterday can have something today: not because it changed, but because somebody
found out. A release that was never deployed isn't checked, nor is what you stopped, nor what runs on
[a server of your own](./16-own-server.md).

## Known vulnerabilities

The app → **Security**, for each environment. The tab says first whether something serious can be fixed. If so,
the app's **Deploys** say it too, beside what's live.

- **What you can fix** comes in two lists, by what helps: [a newer base image](#a-newer-base-image), or
  [newer packages in your project](#newer-packages-in-your-project). Each package has the version you have, and the
  first one without all that was found in it. Open it to see each vulnerability, and the version that is enough for
  that one.
- **Used in attacks** marks what attackers already use. Fix that first.
- **Without a fix yet** is the rest: there's no newer version without them. There are often hundreds, nearly all
  in the base image. That's usual.

Critical, High, Medium and Low say how bad a vulnerability can be, not that your app can be attacked through it. It
may be in a part that your app never uses.

## How to fix them

The version you then deploy is checked too.

### A newer base image

That's the system, and what comes with your language, such as npm or pip. One new build usually takes care of most of them.

| Your app has    | Do this                                                                                                                |
| --------------- | ---------------------------------------------------------------------------------------------------------------------- |
| No `Dockerfile` | Run the workflow again on GitHub. It takes the newest image of [your language's version](./14-without-a-dockerfile.md) |
| A `Dockerfile`  | Name a newer one in `FROM`, and push. With a tag such as `node:26-slim` running the workflow again is enough           |

A smaller base image has fewer packages, so fewer vulnerabilities: `node:26-slim` instead of `node:26`.

### Newer packages in your project

In a Node.js project:

```bash
npm audit fix
```

Then test your app, commit `package.json` and `package-lock.json`, and push. `npm audit` says what is left, and which
of it takes a new major version. With another package manager, use its own command.

Is it a package you never asked for? Then another one brings it along. `npm explain <package>` says which: update
that. With **Also in the base image** beside it, the same version came with npm too: that one takes a newer base image.

In another language, take a newer version of the package that is named, commit the files that change, and push:

| Your project has          | Do this                                                                                      |
| ------------------------- | -------------------------------------------------------------------------------------------- |
| `uv.lock`                 | `uv lock --upgrade-package <package>`                                                        |
| `poetry.lock`             | `poetry update <package>`                                                                    |
| `requirements.txt`        | Write the newer version there                                                                |
| `Gemfile.lock`            | `bundle update --conservative <gem>`                                                         |
| `composer.lock`           | `composer update <package>`                                                                  |
| `pom.xml`, `build.gradle` | Write the newer version there. With Spring Boot, a newer Spring Boot brings most of them     |
| A `.csproj`               | `dotnet add package <package>`                                                               |
| `go.mod`                  | `go get <package>@latest`, then `go mod tidy`. `stdlib` is Go itself: run the workflow again |

> [!NOTE]
> Which list a package is in is a good guess, by its kind and its place in the image. What your `Dockerfile` installs
> with `apt-get` or `apk` is with the base image, and building again helps there too.

## What isn't found

A check knows only what somebody has written down before. It doesn't find:

- **mistakes in your own code;**
- **packages that were built into one file,** as bundlers do: Vite, esbuild, Next.js. The same goes for the scripts of a
  [static site](./02-static-sites.md). Run `npm audit` in the project for those;
- **the packages in a Rust or Elixir app,** and those that Deno takes from JSR: the image doesn't say which they are. Run
  `cargo audit` in a Rust project. In an Elixir one, `mix hex.audit` names those that their authors have withdrawn;
- **what your app downloads** after it starts;
- **anything new,** that nobody knows of yet.

So **Nothing found** means that nothing known was found. It's no proof that an app is safe.

## Malware and miners

They [aren't allowed](./09-what-isnt-allowed.md) on msHosting, and one such app hurts all the others. So mainset
looks for them in every customer's image.

- **A program does it,** on the server where your app runs. It reads the files of the image, and doesn't run them. No
  file leaves that server.
- **If it finds something, a person at mainset is told:** the name of what the file looks like, the file's path, and
  the app's address, or its environment's id if it has no address. They don't get the file, nor anything from inside it.
- **That person decides.** Such a program can be wrong, so nothing is stopped because of it alone. If the app is
  stopped, [you're told](./09-what-isnt-allowed.md#what-happens-then), and can object.

It's the image alone that is looked through: not your variables, your secrets, your databases or what your app prints.
