#!/bin/sh
set -eu
cd "$HOME/Library/Application Support/WilliamWuClock"
if [ "$#" = 0 ] && [ ! -f enabled ]; then exit 0; fi
zone=$(readlink /etc/localtime)
zone=${zone#*/zoneinfo/}
case "$zone" in ""|/*|*..*) exit 1;; esac
[ -f "/usr/share/zoneinfo/$zone" ] || exit 1
endpoint=${1:-https://williamwu.org/api/timezone}
if [ "$#" = 0 ] && [ "$(cat sent 2>/dev/null || true)" = "$zone" ]; then exit 0; fi
payload="$(date +%s):$zone"
signature=$(printf %s "$payload" | /usr/bin/openssl dgst -sha256 -sign key.pem | /usr/bin/base64 | tr -d '\n')
code=$(/usr/bin/curl -qsS --max-time 15 -o /dev/null -w '%{http_code}' \
  -H "X-Clock-Signature: $signature" -H 'Content-Type: text/plain' --data-binary "$payload" "$endpoint")
[ "$code" = 204 ] || exit 1
if [ "$#" = 0 ]; then printf %s "$zone" > sent; fi
