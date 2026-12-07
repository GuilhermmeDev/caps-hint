#!/usr/bin/env bash
set -euo pipefail
uuid=caps-hint@GuilhermmeDev.github.io
target="$HOME/.local/share/gnome-shell/extensions/$uuid"
mkdir -p "$(dirname "$target")"
ln -sfn "$(cd "$(dirname "$0")" && pwd)" "$target"
gnome-extensions disable lockkeys@vaina.lt 2>/dev/null || true
echo "Log out and back in, then: gnome-extensions enable $uuid"
