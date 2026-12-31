# Contributing

Use a separate branch and worktree for every task, including concurrent work. The primary checkout stays on `main` and is not a development directory.

## Worktree lifecycle

1. In the primary checkout, fetch current remote changes: `git fetch origin`.
2. Create the sibling worktree directory if needed: `mkdir -p ../ChessNerd-worktrees`. Choose a unique branch and directory for the task, then create both from the latest remote main: `git worktree add -b feat/lesson-navigation ../ChessNerd-worktrees/lesson-navigation origin/main`.
3. Enter the new worktree, make focused changes, and run relevant tests. Separate parallel tasks into separate worktrees and branches.
4. Review `git status`, `git diff`, and `git diff --cached`; exclude secrets, private context, and unrelated changes. Make atomic commits with meaningful Conventional Commit types, scopes, and descriptions (for example, `docs(workflow): explain worktree cleanup`). Give substantial commits a body describing what changed and why. Avoid generic messages.
5. Push with `git push -u origin feat/lesson-navigation`, then use `gh pr create` or update the existing PR. Complete the PR template, including tests, security, licensing, screenshots for visual changes, and limitations.
6. Wait for the owner to review and manually merge after required checks pass. Never automatically merge, force-push, rewrite shared history, or bypass required checks. Squash merging is preferred; use a meaningful final commit message.
7. After the PR is confirmed merged, inspect the worktree with `git status`. Never remove a worktree with uncommitted changes or unmerged work without explicit approval. From the primary checkout, run `git worktree remove ../ChessNerd-worktrees/lesson-navigation`. Delete the local branch with `git branch -d feat/lesson-navigation` if Git confirms it is merged. For a squash merge, first verify the PR's merged status, then `git branch -D feat/lesson-navigation` can remove the local branch. Delete a remote branch only after confirming it is merged and no longer needed.
8. Preserve any local changes in the primary checkout. Fetch and, when safe, synchronize main with `git pull --ff-only`; never overwrite local work.

## Checks and local context

Run `python3 scripts/check_foundation.py` from the worktree. CI runs this check for pull requests and pushes. Keep machine-specific notes in `.local-context/`, using [the example](docs/local-context.example.md) as a starting point. Ignored files are not encrypted and are not suitable for storing secrets. Follow [security](SECURITY.md) and [licensing](docs/licensing.md) guidance.

## Application checks

Use the Node and npm setup in [README.md](README.md). Run these checks in the feature worktree.

1. Run `npm ci` to install locked dependencies and `npx playwright install --with-deps chromium --only-shell` to prepare the test browser. The latter may need administrator access for system libraries.
2. Run `npm test` for the unit suite and `npm run build` for the TypeScript check and production bundle.
3. Stop any active Vite preview for this worktree. Run `npm run test:browser` to test the built site under the Pages subpath and generate review images in `test-results/`.
4. Include screenshots or link the PR's `shell-screenshots` CI artifact for visual review. Inspect the production output for private material and update the [inventory](docs/licensing.md) with new assets and dependencies.
