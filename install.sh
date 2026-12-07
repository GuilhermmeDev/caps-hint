#!/usr/bin/env bash
set -euo pipefail
uuid=caps-hint@GuilhermmeDev.github.io
target="$HOME/.local/share/gnome-shell/extensions/$uuid"
mkdir -p "$(dirname "$target")"
ln -sfn "$(cd "$(dirname "$0")" && pwd)" "$target"
echo "Log out and back in, then: gnome-extensions enable $uuid"
