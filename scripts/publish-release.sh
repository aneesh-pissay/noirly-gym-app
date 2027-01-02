#!/usr/bin/env bash
# Puts one file on a GitHub release. Use: publish-release.sh TAG FILE [options for `gh release create`]
# GitHub now and then answers with a server error half way, so it tries up to 4 times.
set -euo pipefail
tag=$1
file=$2
shift 2
name=$(basename "$file")

# "published", "draft" or nothing. An error can also come after the release went out all the same.
state() {
  gh release view "$tag" --json isDraft,assets \
    --jq "if .isDraft then \"draft\" elif any(.assets[]; .name == \"$name\") then \"published\" else \"\" end" \
    2>/dev/null || true
}

for try in 1 2 3 4; do
  if gh release create "$tag" "$file" "$@"; then
    exit 0
  fi
  sleep $((try * ${RETRY_SEC:-15}))
  case $(state) in
    published)
      echo "The release is there in spite of the error."
      exit 0
      ;;
    draft)
      # Half a release from this try. It was never public, and it would be in the way.
      gh release delete "$tag" --yes || true
      ;;
  esac
  echo "Try $try of 4 did not work."
done
echo "::error::GitHub did not accept the release. Run this job again later."
exit 1
