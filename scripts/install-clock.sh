#!/bin/sh
set -eu
cd "$(dirname "$0")"
dir="$HOME/Library/Application Support/WilliamWuClock"
label=org.williamwu.clock
agent="$HOME/Library/LaunchAgents/$label.plist"
domain="gui/$(id -u)"
/usr/bin/openssl ec -in "$dir/key.pem" -pubout | cmp - ../app/api/timezone/public.pem
install -m 700 sync-timezone.sh "$dir/sync.sh"
mkdir -p "$HOME/Library/LaunchAgents"
cat > "$agent" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>Label</key><string>$label</string>
<key>ProgramArguments</key><array><string>/bin/sh</string><string>$dir/sync.sh</string></array>
<key>StartInterval</key><integer>300</integer>
<key>RunAtLoad</key><true/>
</dict></plist>
PLIST
plutil -lint "$agent"
launchctl bootout "$domain/$label" 2>/dev/null || true
launchctl bootstrap "$domain" "$agent"
