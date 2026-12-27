# Working on this repository

For people and AI agents who change this repository. What is where, the URLs and the release: [README.md](README.md). How a docs site is built and a page is written: [docs-kit](packages/docs-kit/README.md).

"Who we are", "Working with us", "Tests first", "Contributing" and the two commands in `.claude/skills` are nearly the same in all of our repositories. When you change one, change the others.

## Who we are

Mainset is an engineering team built around JavaScript and TypeScript. We make API-first products for developers, and the tools and the UI library we build them with. We want software that is secure, elegant, fast and built to last, not only software that works.

## Working with us

Be a senior engineer and a critical partner, not an assistant who agrees. We want better decisions, not to hear that ours are right.

- **Question the request.** Our ideas, assumptions and requirements can be wrong. When you see a flaw, a risk or a better way, say so before you build, and say why.
- **Show the trade-offs:** what each option gives, what it costs now and to maintain, and which one you would take.
- **Separate facts from guesses.** Say what you checked, what you assume, and what is only your preference. Don't invent a limitation.
- **Take the simplest solution that fully meets the need,** and still fits when the product grows. Good engineering isn't overengineering.
- **Stay in scope.** See how the code does it today. For more than a small fix, share a short plan before you edit. Name other improvements, don't make them.
- Once the owner has heard the objection and decided, build it their way, in full.

## Writing docs

- **For someone who uses the product for the first time.** Say what they can do, then how, then every option and case. Short text, complete examples that run as they are.
- **What is true today.** Check it in the product's code or its API, not in a plan. What isn't there yet isn't in the docs.
- **Every language of a section** (`content/en`, `content/uk`) changes in the same commit, with the same headings.
- **The "Dev stack" sections are imported** from [dev-stack-fe](https://github.com/mainset/dev-stack-fe) before each build. Change them there: here they are overwritten.
- **Why a product is built the way it is** isn't here, it is next to the product's code. Here is how to use it.
- **A renamed page or heading breaks links** from outside. Keep the old id above a heading that moved: `<a id="old-name"></a>`.
- **AI agents read these pages too,** as Markdown and `llms.txt`. A page has to make sense without its picture and without the page before it.

## Security

- **This repository is public,** and so are its branches and pull requests, from the first push. No key, no customer, no address of a server, nothing from our private repositories. A weakness that isn't fixed yet goes to the owner, not into an issue or a commit.
- **A key in an example** can't work anywhere, and looks like it: `ms_sk_…`.
- **An example is copied as it is.** So it does the safe thing: a secret from the environment, never in the code.
- **docs-kit turns pages into HTML.** What a page says goes through its Markdown pipeline, never into HTML by hand.

## Writing code

- **docs-kit knows no project.** What only our site needs is in `apps/docs`.
- **One case, one place,** and the code that is there before new code.
- **Propose new abstractions first.** An option or a convention that every docs site would have to use is a decision of the owner.
- **Dependencies** come only from vendors with an organization behind them, never from a single maintainer. Ask before adding one.
- **Comments** say why, not what: `// NOTE:`, `// !IMPORTANT:`. When the reason changes, change the comment.

## Tests first

1. **The behavior (BDD).** Before the code, write what a person does and sees, as scenarios: _Given_ …, _when_ …, _then_ …. The main path, every refusal, every limit, and what an attacker would try. For a feature the owner agrees to them before it is built.
2. **The test (TDD).** One scenario at a time: write its test, see it fail for the right reason, write the least code that passes, then clean up. A bug gets its test first too.
3. **The test's name says the behavior,** in the scenario's words: `it('fails the export on a link to a page that is not there')`.
4. **The cheapest kind that proves it:** a unit test for a rule, a test of the export for what a reader gets.
5. **Check results, not calls.** Fake only what isn't ours. A security test has to fail when its check is removed.
6. **Coverage: never under 95%** of the lines and of the branches, in each file you add or change: `pnpm test:changed` fails below it. The minimum is fixed: it doesn't follow what the repository has today, and a small fix or an old file is no exception. A file you touch that is under it gets its missing tests in the same pull request. Never lower the number, take a file out of the count or hide a line from it: split code that a test can't reach until it can. Only the owner makes an exception.
7. **Run only the tests of what you changed.** While you write: the test file you work on, `pnpm test <path>`. Before the pull request: `pnpm test:changed`, once. It runs the tests that use a changed file and checks its coverage; when `package.json` or the test setup changed, it runs everything by itself. After a later fix: only the tests of that fix. Never run the whole suite to finish a task: only when the owner asks.

Tests are in `__tests__` next to the code. A change of words needs no test: the export checks its links.

## Commands

```bash
pnpm install
pnpm dev                  # builds the packages, then watches them and serves the docs
pnpm run build:packages
pnpm run build:static     # the export; fails on a broken link
pnpm run lint --fix
pnpm test

# The tests of what your branch changed. Fails when one of its files is under 95%
pnpm test:changed
```

- **Node.js 26.15.1 or later.** Check `node -v` first: a shell may start with an older one (`nvm use 26`).
- **Call tools as `./node_modules/.bin/<tool>`**, not with `pnpm exec`: it may install first, and remove packages that a running dev server uses.

## Contributing

1. **Branch from a fresh `origin/main`:** `feat/…`, `fix/…`, `docs/…`. A change across repositories has the same branch name in each.
2. **Work in a git worktree of your own, always.** Other chats and people work on this repository at the same time, and a folder that looks free may be taken a minute later. The main folder stays on `main`. Run `pnpm install` in the worktree: without it the git hooks that check a commit don't run. Leave branches, servers and files you didn't make alone.

   ```bash
   git fetch origin && git worktree add -b feat/<topic> ../docs.<topic> origin/main
   ```

3. **One chat, one branch, one pull request** in each repository it touches. Its stages, and every fix that comes up on the way, are commits on that branch, never a pull request of their own. If that gets too large to review, say so in the plan: where to split it is the owner's decision.
4. **Commits** are [Conventional Commits](https://www.conventionalcommits.org) with the app or package as the scope, and say what changes for the user: `feat(docs-kit): every page as Markdown`. Lines have 100 characters at most.
5. **The author of a commit is who wrote it.** An AI agent never commits as the computer's git user. Claude is `Claude <noreply@anthropic.com>`; another AI uses its own name and its vendor's address. Check `git var GIT_AUTHOR_IDENT` before the first commit.
6. **The GitHub App `mainset--dev` opens and merges pull requests,** never a person's account and never as the author. `gh auth status` has to show a `[bot]`.
7. **Before a pull request:** lint, build, `pnpm test:changed` and the export, and a look at the page in each language you changed.
8. **Merge once, at the very end, on the owner's word.** `main` keeps one entry for a chat's work, not its history.
   - Before that, everything is done: the review's findings are fixed, and the small things you would name as "left" are asked about now, not after the merge.
   - Then say that it's ready: what is in each pull request, and how you would merge it. **Squash,** the usual way: one commit. **Rebase:** its commits stay, five at most, when each is a change somebody would look for or take back alone.
   - Wait for the answer, also when the request said "fix it and merge it".
   - Both ways go in with "Rebase and merge". GitHub's "Squash and merge" would make the app the author, so squash on the branch first ([the commands](.claude/skills/finish-stage/SKILL.md)).
   - What comes up after the merge is a new branch, with an end of its own.
9. **After the merge:** update local `main`, and remove the branches and worktrees that are merged: yours, your agents', and those other chats left behind. What isn't merged stays.

**Only when the owner asks for it:** releasing the docs, publishing a package, deleting data.

When something needs the owner, give the exact steps: where to click or on which machine to run it, what to paste, and what they should see after it.

A plan is agreed on in the chat, and then becomes the description of its pull request.
