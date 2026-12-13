#!/usr/bin/env bash
# Create the GitHub release v1.2.1 and upload the app files.
set -e

REPO="vortex-core-app/Vortex-Core"
TAG="v1.2.1"

TOKEN=$(printf "protocol=https\nhost=github.com\n\n" | git credential fill 2>/dev/null | sed -n 's/^password=//p')
if [ -z "$TOKEN" ]; then
  echo "ERROR: no GitHub token. Sign in again."
  exit 1
fi

# Create the release. If it exists, find it.
BODY='{"tag_name":"'"$TAG"'","target_commitish":"main","name":"Vortex Core 1.2.1","body":"Windows and Android builds of Vortex Core 1.2.1. The Windows app is unsigned, so Windows may show a warning. Click More info, then Run anyway. The Android file is a test build, not from the Play Store.","draft":false,"prerelease":false}'

RESP=$(curl -s -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/vnd.github+json" \
  "https://api.github.com/repos/$REPO/releases" \
  -d "$BODY")

ID=$(echo "$RESP" | sed -n 's/.*"id": *\([0-9]*\),.*/\1/p' | head -1)
if [ -z "$ID" ]; then
  echo "Could not create release. Reply:"
  echo "$RESP" | head -20
  exit 1
fi
echo "Release id: $ID"

upload() {
  local file="$1"
  local name="$2"
  echo "Uploading $name ..."
  curl -s -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/octet-stream" \
    --data-binary @"$file" \
    "https://uploads.github.com/repos/$REPO/releases/$ID/assets?name=$name" \
    | sed -n 's/.*"state": *"\([a-z]*\)".*/  state: \1/p'
  echo "  done: $name"
}

upload "release/Vortex Core Setup 1.2.1.exe" "VortexCore-Setup-1.2.1.exe"
upload "release/Vortex Core 1.2.1.apk" "VortexCore-1.2.1.apk"

echo "All done."
