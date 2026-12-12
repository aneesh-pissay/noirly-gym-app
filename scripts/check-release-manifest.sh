#!/usr/bin/env bash
# Fails if the release build can reach the network.
# Run after `./gradlew assembleRelease` (or bundleRelease) from the repo root.
set -euo pipefail

forbidden='android.permission.INTERNET|android.permission.ACCESS_NETWORK_STATE'
status=0

# Prefer the final packaged manifest (merged_manifests), then the main merged one.
manifest=$(find android/app/build/intermediates/merged_manifests -path '*release*' \
  -name AndroidManifest.xml 2>/dev/null | head -n 1 || true)
if [[ -z "$manifest" ]]; then
  manifest=$(find android/app/build/intermediates/merged_manifest -path '*release*' \
    -name AndroidManifest.xml 2>/dev/null | head -n 1 || true)
fi
if [[ -z "$manifest" ]]; then
  echo "No merged release manifest found. Build the release variant first." >&2
  exit 1
fi
echo "Merged release manifest: $manifest"
if grep -Eq "$forbidden" "$manifest"; then
  echo "FAIL: the merged release manifest requests network permissions:" >&2
  grep -En "$forbidden" "$manifest" >&2
  status=1
else
  echo "OK: no network permissions in the merged release manifest."
fi

# Double-check the packaged APK when aapt2 is available.
apk=$(find android/app/build/outputs/apk/release -name '*.apk' 2>/dev/null | head -n 1 || true)
aapt2=$(find "${ANDROID_HOME:-/nonexistent}/build-tools" -name aapt2 -type f 2>/dev/null | sort | tail -n 1 || true)
if [[ -n "$apk" && -n "$aapt2" ]]; then
  echo "Permissions in $(basename "$apk"):"
  "$aapt2" dump permissions "$apk" | tee /tmp/apk-permissions.txt
  if grep -Eq "$forbidden" /tmp/apk-permissions.txt; then
    echo "FAIL: the release APK requests network permissions." >&2
    status=1
  fi
fi

exit $status
