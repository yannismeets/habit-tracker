#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
# Reuse the original PWA icon. The PNG is generated rather than committed twice.
sips -z 1024 1024 icon-512.png --out native/HabitTracker/Assets.xcassets/AppIcon.appiconset/AppIcon.png >/dev/null
