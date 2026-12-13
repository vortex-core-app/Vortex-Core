#!/usr/bin/env bash
# Builds the Android app. Uses the toolchain in .tools/ if it is there.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

export JAVA_HOME="$ROOT/.tools/jdk/jdk-21.0.13.1+2"
export ANDROID_HOME="$ROOT/.tools/sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$PATH"

if [ ! -x "$JAVA_HOME/bin/java.exe" ]; then
  echo "JDK 21 not found in .tools/jdk. Run the setup step first."
  exit 1
fi
if [ ! -d "$ANDROID_HOME/platforms" ]; then
  echo "Android SDK not found in .tools/sdk. Run the setup step first."
  exit 1
fi

printf 'sdk.dir=%s\n' "$(cygpath -m "$ANDROID_HOME")" > android/local.properties

node scripts/sync-web.mjs
node scripts/gen-android-icons.mjs
npx cap sync android

cd android
./gradlew.bat assembleDebug --no-daemon

APK="$ROOT/android/app/build/outputs/apk/debug/app-debug.apk"
echo "APK: $APK"
ls -lh "$APK"
