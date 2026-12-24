#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")"
for node_bin in "${CODEX_SIDEBAR_NODE:-}" \
    "${CODEX_SIDEBAR_APP:-/Applications/ChatGPT.app}/Contents/Resources/node" \
    "/Applications/Codex.app/Contents/Resources/node" \
    "$HOME/Applications/ChatGPT.app/Contents/Resources/node" \
    "$HOME/Applications/Codex.app/Contents/Resources/node" "$(command -v node || true)"; do
    if [[ -n "$node_bin" && -x "$node_bin" ]] && "$node_bin" -e 'process.exit(+process.versions.node.split(".")[0] < 22 ? 1 : 0)'; then
        exec "$node_bin" mac-launcher.cjs --uninstall
    fi
done
echo '需要 Node.js 22 或更新版本来完成卸载。' >&2
exit 1
