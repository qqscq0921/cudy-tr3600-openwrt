#!/usr/bin/env bash
set -euo pipefail

OWRT_DIR="${1:?usage: apply_luci_patches.sh <openwrt-dir>}"

cd "$OWRT_DIR"

echo "Fixing LuCI Wi-Fi TX power list for multi-band radios..."
python3 - <<'PY'
from pathlib import Path

p = Path("feeds/luci/modules/luci-mod-network/htdocs/luci-static/resources/view/network/wireless.js")
text = p.read_text()
old = """\tload: function(section_id) {
\t\treturn this.callTxPowerList(section_id).then(L.bind(function(pwrlist) {
"""
new = """\tload: function(section_id) {
\t\tconst device = this.wifiNetwork ? (this.wifiNetwork.getIfname() || section_id) : section_id;
\t\treturn this.callTxPowerList(device).then(L.bind(function(pwrlist) {
"""

assert old in text, "LuCI TX power list anchor not found"
p.write_text(text.replace(old, new, 1))
assert new in p.read_text(), "LuCI TX power list patch did not apply"
print("  -> wireless.js patched to query the active AP interface")
PY
