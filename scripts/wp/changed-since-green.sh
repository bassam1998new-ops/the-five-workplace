#!/usr/bin/env bash
# Usage: bash scripts/wp/changed-since-green.sh <path>...
# Prints "changed=false" only when it can tell that none of the paths differs from main (a pull request)
# or from the last commit of main whose whole run was green (a push to main): of ci.yml, or of the workflow
# file that GREEN_WORKFLOW names. Anything it cannot tell is "changed=true", so a job that reads it runs.
# Needs a full checkout, and on a push GH_TOKEN with `actions: read`.
set -uo pipefail

base=""
if [ "$#" -gt 0 ] && [ "${GITHUB_EVENT_NAME:-}" = "pull_request" ]; then
  # The checkout is the pull request merged into main: its first parent is main, its second the branch.
  if git rev-parse --verify --quiet HEAD^2 > /dev/null; then base="HEAD^1"; fi
elif [ "$#" -gt 0 ] && [ "${GITHUB_EVENT_NAME:-}" = "push" ] && [ "${GITHUB_REF:-}" = "refs/heads/main" ]; then
  # Not the commit before: a job that was red there must not be forgotten by the next push.
  runs="repos/$GITHUB_REPOSITORY/actions/workflows/${GREEN_WORKFLOW:-ci.yml}/runs?branch=main&event=push&status=success&per_page=1"
  base="$(gh api "$runs" --jq '.workflow_runs[0].head_sha // empty')" || base=""
fi

answer=true
if [ -n "$base" ] && changed="$(git diff --name-only "$base" HEAD -- "$@")" && [ -z "$changed" ]; then
  answer=false
fi
echo "Compared with: ${base:-nothing}. Changed files: ${changed:-none seen}" >&2
echo "changed=$answer"
