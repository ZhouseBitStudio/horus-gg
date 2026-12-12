# Rollback

## Restore the baseline source

The baseline Git tag is `horus-gg-pre-stitch-2026-12-13`. To make a separate clean checkout without changing the current branch:

```sh
git worktree add ../horus-gg-baseline horus-gg-pre-stitch-2026-12-13
```

The local pre-change bundle is stored outside the deployment files at `work/backup/horus-gg-pre-stitch-2026-12-13.bundle`. The `work/` directory is git-ignored and must not be uploaded or committed.

## Revert this branch's changes

After the feature changes are committed, use `git revert <feature-commit>` on the feature branch. Keep the baseline tag and bundle until the new revision has been accepted.

## Roll back a Worker deployment

No Worker version has been deployed by this redesign branch. If a future preview deploy needs to be rolled back, first list its deployed versions and then roll back the preview Worker by its saved version ID:

```sh
npx wrangler versions list --name horus-gg-stitch-preview
npx wrangler rollback <previous-version-id> --name horus-gg-stitch-preview
```

Do not run these commands against the production Worker as part of this branch.
