#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
export LANG=en_US.UTF-8
if ! xcrun --sdk iphoneos --show-sdk-path >/dev/null 2>&1; then
  echo '未找到 iOS SDK。请安装并打开完整版 Xcode，检查 Xcode → Settings → Locations → Command Line Tools。'
  exit 1
fi
xcodebuild -version
plutil -lint Zeri/Info.plist Zeri/PrivacyInfo.xcprivacy
xcodebuild -project Zeri.xcodeproj -scheme Zeri -configuration Release \
  -destination 'generic/platform=iOS' -derivedDataPath "$PWD/.BuildCheck" \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO build
APP="$PWD/.BuildCheck/Build/Products/Release-iphoneos/Zeri.app"
test -x "$APP/Zeri" && test -f "$APP/issuer.cer" && test -f "$APP/web/index.html" && test -f "$APP/web/data/calendar.js" && test -f "$APP/web/compass.html" || { echo '资源不完整'; exit 1; }
echo '未签名构建检查通过。请在 Xcode 选择 Team 并执行 Archive。此检查本身不导出 IPA。'
