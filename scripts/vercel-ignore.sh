#!/usr/bin/env bash
head="${VERCEL_GIT_COMMIT_SHA:-HEAD}"
base="$VERCEL_GIT_PREVIOUS_SHA"
if [ -z "$base" ]; then
  [ "$VERCEL_ENV" = "production" ] && exit 1
  base="main"
fi
[ "$base" = "$head" ] && exit 1
if ! git cat-file -e "$base^{commit}" 2>/dev/null; then
  git fetch --quiet --depth=1 "https://github.com/$VERCEL_GIT_REPO_OWNER/$VERCEL_GIT_REPO_SLUG.git" "$base" || exit 1
  base="FETCH_HEAD"
fi
git diff --quiet "$base" "$head" -- . ':(exclude)paramin' ':(exclude)prospection' ':(exclude)supabase' ':(exclude).github' && exit 0
exit 1
