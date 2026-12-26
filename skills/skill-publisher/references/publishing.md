# Git, new repositories and licences

Git rules from the user or project decide the style of branches and commits. Steps 3, 7 and 8 below apply in any case: a usual "merge into `main` and push" can publish unrelated commits that were waiting in the clone. `main` means the repository's default branch.

## Update an existing repository

1. Look first: `git status --short --branch`, `git remote -v`, `git log --oneline -10`. Changes and commits that were there before you started belong to someone else. Do not commit, move, push or discard them.
2. Get the latest version with `git fetch origin`.
3. Start a new branch from the published version, not from whatever is checked out:
   - The clone has no changed files and no unpublished commits, and the installed skill is not linked to it: `git switch --no-track -c <branch> origin/main`.
   - Otherwise use a separate checkout: `git worktree add --no-track -b <branch> <temporary-folder> origin/main`.
4. Make the changes and review them.
5. Stage your files by name, read everything in `git diff --cached`, and commit in the style of the recent commits.
6. Run the checker's `outgoing` command. It lists each commit, file, author and committer that a push would make public. If an email should stay private, set a no-reply address for this repository only and make the commit again; GitHub offers such an address.
7. Show the result to the user and wait for the yes.
8. Push exactly the commit they approved: `git push origin <commit>:refs/heads/main`. If the repository works with pull requests, see below.
9. Run `git fetch origin`, check that `origin/main` is that commit, and look at the files on GitHub. Remove a separate checkout with `git worktree remove` once nothing in it is needed. The user's own clone stays as it was; offer to update it.

### With a pull request

Pushing a branch to a public repository already makes it public, so wait for the same yes first.

1. Push the approved commit as a branch, `git push origin <commit>:refs/heads/<branch>`, and open the pull request.
2. Wait until it is merged. The merge may create a new commit, so `origin/main` need not be the approved one.
3. Run `git fetch origin`, then `git diff <commit> origin/main -- skills/<name>`. No output means that the skill arrived as approved.
4. Use the merged commit, `git rev-parse origin/main`, when you record the upload.

### If something goes wrong

If a push is rejected, someone published something in the meantime. Fetch, bring the new commits into the branch, and go back to step 4: the result is no longer the one the user approved. Do not force-push. If sign-in fails, ask the user to sign in, and never ask for a password or token.

If a secret was committed but not pushed, remove it from the branch's history as well. Deleting it in a later commit is not enough, because the push includes the earlier one. If it was pushed, tell the user to replace it at once, because deleting the file does not remove it from the history.

## Create a repository

Ask for the name. If the user's own rules say whether new repositories are public or private, follow them without asking. Otherwise ask: strangers can only install from a public repository, while a private one works for people the user invites on GitHub. Create it as private if they are unsure; it can be opened later.

Before you make a repository public, do the history check described below, tell the user what becomes visible, and wait for a clear yes to exactly that.

Use this layout, unless the user has another:

```text
README.md
LICENSE
.gitignore
skills/
  <skill-name>/
    SKILL.md
```

An empty repository has no `origin/main` to branch from. Make the first commit on a local `main` and run `outgoing`, which then lists everything as new. After the yes, push it with `git push origin <commit>:refs/heads/main`.

Put `.env*`, `__pycache__/`, `node_modules/`, `.DS_Store` and `*.zip` in `.gitignore`. Before a private repository becomes public, check its whole history for private information, not only the latest files.

## Licence

Without a licence, people can read the skills on GitHub but have no clear permission to reuse or change them. Point this out once and let the user choose:

- **MIT** is short and common. It allows almost any use if the licence text stays with the copy.
- **Apache 2.0** is similar, with explicit patent terms.

Use the official text, unchanged except for the year and the copyright holder. The holder's name becomes public, so ask which name to use if it does not already appear in the repository or on the public profile. Material from other people keeps its own licence and credit.
