#!/usr/bin/env bash
# Publishes dist/ to the user-site repo, served at https://chadmaddela.github.io/
# (spec Section 11, D1). Run by CI (verify.yml) after `npm run verify` has
# passed, on main only.
#
# Each deploy is one fresh commit, force-pushed: the history lives in this
# source repo, and keeping old builds would pile up CV PDFs.
#
# DEPLOY_KEY is the private half of a deploy key with write access to the
# user-site repo only (repository secret PAGES_DEPLOY_KEY). GitHub's host key
# is pinned below, so the push can't be sent to an impostor host.
set -euo pipefail

: "${DEPLOY_KEY:?PAGES_DEPLOY_KEY secret is not set}"
: "${SOURCE_SHA:?}"
TARGET='git@github.com:ChadMaddela/ChadMaddela.github.io.git'
# From https://api.github.com/meta (SHA256:+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU).
GITHUB_HOST_KEY='github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl'

[ -f dist/index.html ] && [ -f dist/.nojekyll ] || { echo 'deploy: dist/ is not a complete build' >&2; exit 1; }

secrets="$(mktemp -d)"
trap 'rm -rf "$secrets"' EXIT
printf '%s\n' "$DEPLOY_KEY" > "$secrets/key"
printf '%s\n' "$GITHUB_HOST_KEY" > "$secrets/known_hosts"
chmod 600 "$secrets/key"
export GIT_SSH_COMMAND="ssh -i $secrets/key -o IdentitiesOnly=yes -o UserKnownHostsFile=$secrets/known_hosts -o StrictHostKeyChecking=yes"

cd dist
git init -q -b main
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git add -A
git commit -q -m "Deploy ChadMaddela/Multi-Discipline-Portfolio@${SOURCE_SHA}"
git push -q --force "$TARGET" main
echo "deploy: published ${SOURCE_SHA} to chadmaddela.github.io"
