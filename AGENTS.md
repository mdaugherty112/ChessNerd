# Agent instructions

ChessNerd is an open-source chess learning platform planned for GitHub Pages. Read [CONTRIBUTING.md](CONTRIBUTING.md), the [architecture](docs/architecture.md), and the [roadmap](docs/roadmap.md) before making changes. Do not implement unrequested features.

## Mandatory isolated workflow

Every development task uses a dedicated feature branch and worktree in the sibling `ChessNerd-worktrees` directory. Keep the primary checkout on `main`; never share a mutable worktree or feature branch between parallel tasks.

1. From the primary checkout, run `git fetch origin`. Choose a unique descriptive task name and branch, such as `feat/lesson-navigation`, then create it from the latest remote main: `git worktree add -b feat/lesson-navigation ../ChessNerd-worktrees/lesson-navigation origin/main`. Create the sibling directory first if needed.
2. Work and test inside that worktree. Keep changes focused and check `git status` and `git diff` (including staged changes) before committing. Do not include unrelated user changes or secrets.
3. Make descriptive, atomic Conventional Commits with meaningful scopes, such as `docs(workflow): explain worktree cleanup`. Substantial commits need a body explaining what changed and why. Never rewrite shared history or force-push.
4. Push the branch and create or update a pull request using `gh pr create` or `gh pr edit`. Include the PR template details, test results, security and licensing considerations, and screenshots for visual changes.
5. Wait for the owner to manually review and merge after required checks pass. Never auto-merge, bypass checks, or merge on the owner's behalf.
6. After a confirmed merge, inspect `git status` in the worktree and confirm the branch's changes were merged (for squash merges, inspect the PR's merged status rather than relying on ancestry). Never remove a worktree containing uncommitted changes or unmerged work without explicit approval. From the primary checkout, remove a clean, merged worktree with `git worktree remove ../ChessNerd-worktrees/lesson-navigation`; delete the local branch with `git branch -d feat/lesson-navigation` only if Git confirms it is merged, or after confirming a squash merge use `git branch -D feat/lesson-navigation`. Delete the remote branch only after confirming it is merged and no longer needed.
7. In the primary checkout, preserve any local changes, then fetch and fast-forward `main` with `git pull --ff-only` when safe. Do not overwrite local changes.

Run relevant checks before requesting review. Follow [SECURITY.md](SECURITY.md) and [asset licensing guidance](docs/licensing.md). Local context belongs in `.local-context/`; ignored files are not a secure secret store. Do not expose private context in commits, PRs, logs, or artifacts.

## Application work

Run the [application checks](CONTRIBUTING.md#application-checks) before pushing. Use original artwork. Keep Chess.com piece sets and other third-party artwork out of source, fixtures, screenshots and builds until redistribution rights are verified and recorded in the [inventory](docs/licensing.md).
