#!/usr/bin/env bash
# Upload one file to an existing GitHub release.
# Usage: bash scripts/upload-release-asset.sh <file> <asset-name> [tag]
set -e

FILE="$1"
NAME="$2"
TAG="${3:-v1.2.1}"
REPO="vortex-core-app/Vortex-Core"

TOKEN=$(printf "protocol=https\nhost=github.com\n\n" | git credential fill 2>/dev/null | sed -n 's/^password=//p')
if [ -z "$TOKEN" ]; then
  echo "ERROR: no GitHub token. Sign in again."
  exit 1
fi

ID=$(curl -s -H "Authorization: Bearer $TOKEN" \
  "https://api.github.com/repos/$REPO/releases/tags/$TAG" \
  | sed -n 's/.*"id": *\([0-9]*\),.*/\1/p' | head -1)
if [ -z "$ID" ]; then
  echo "ERROR: release $TAG not found."
  exit 1
fi

echo "Uploading $NAME to $TAG (release $ID) ..."
curl -s -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/octet-stream" \
  --data-binary @"$FILE" \
  "https://uploads.github.com/repos/$REPO/releases/$ID/assets?name=$NAME" \
  | sed -n 's/.*"state": *"\([a-z]*\)".*/  state: \1/p'
echo "Done: $NAME"
