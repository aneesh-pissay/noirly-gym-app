#!/usr/bin/env bash
# Fails if the release APK asks for any Android permission the app does not need.
# INTERNET and REQUEST_INSTALL_PACKAGES are there only for updates from the GitHub releases;
# POST_NOTIFICATIONS and RECEIVE_BOOT_COMPLETED only for the training reminders.
# Run after `./gradlew assembleRelease` from the repo root, with ANDROID_HOME set.
set -euo pipefail

allowed='android\.permission\.(INTERNET|POST_NOTIFICATIONS|RECEIVE_BOOT_COMPLETED|REQUEST_INSTALL_PACKAGES|VIBRATE)'

apk=$(find android/app/build/outputs/apk/release -name '*.apk' 2>/dev/null | head -n 1 || true)
aapt2=$(find "${ANDROID_HOME:-/nonexistent}/build-tools" \( -name aapt2 -o -name aapt2.exe \) -type f 2>/dev/null | sort | tail -n 1 || true)
if [[ -z "$apk" || -z "$aapt2" ]]; then
  echo "Needs a built release APK and aapt2 from ANDROID_HOME." >&2
  exit 1
fi

asked=$("$aapt2" dump permissions "$apk" | tr -d '\r' | sed -n "s/^uses-permission[^:]*: name='\([^']*\)'.*/\1/p")
echo "Permissions in $(basename "$apk"):"
echo "$asked"
extra=$(echo "$asked" | grep '^android\.permission\.' | grep -Evx "$allowed" || true)
if [[ -n "$extra" ]]; then
  echo "FAIL: the release APK asks for permissions it should not:" >&2
  echo "$extra" >&2
  exit 1
fi
echo "OK: nothing beyond updates, reminders and vibration."
