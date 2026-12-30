#!/bin/bash
# Builds the iPhone app on a Mac. "simulator" checks that it compiles; "ipa"
# packs an unsigned app file, to be signed by whoever installs it.
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/build-single.js
cp dist/sem-planner.html ios/App/index.html
command -v xcodegen >/dev/null || brew install xcodegen
(cd ios && xcodegen generate)
version=$(sed -n "s/.*version: '\([0-9.]*\)'.*/\1/p" js/config.js)
args=(-project ios/SemPlanner.xcodeproj -scheme SemPlanner -configuration Release -derivedDataPath dist/ios
      CODE_SIGNING_ALLOWED=NO MARKETING_VERSION="$version" CURRENT_PROJECT_VERSION="${GITHUB_RUN_NUMBER:-1}")
if [ "${1:-simulator}" = ipa ]; then
  xcodebuild "${args[@]}" -sdk iphoneos -destination 'generic/platform=iOS' build -quiet
  rm -rf dist/Payload dist/sem-planner.ipa
  mkdir -p dist/Payload
  cp -R dist/ios/Build/Products/Release-iphoneos/SemPlanner.app dist/Payload/
  (cd dist && zip -qry sem-planner.ipa Payload)
else
  xcodebuild "${args[@]}" -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' build -quiet
fi
