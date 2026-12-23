#!/bin/bash
# 预览站点守护：站点进程掉线即重启，公网转发进程掉线即重连。
#
# 用法：TUNNEL_CMD='tunnelmole 3000' bash scripts/keepalive.sh
#   PORT          服务端口，默认 3000
#   STATE         运行状态目录，默认 <工程>/.run
#   TUNNEL_CMD    转发进程命令（必填），例如
#                 'cloudflared tunnel --url http://127.0.0.1:3000 --no-autoupdate'
#                 或 'tunnelmole 3000'
#   URL_PATTERN   从转发进程日志里抓公网地址的正则，默认抓 trycloudflare / tunnelmole 两种
set -u
SITE_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${PORT:-3000}"
STATE="${STATE:-$SITE_DIR/.run}"
URL_PATTERN="${URL_PATTERN:-https://[a-z0-9-]+\.(trycloudflare\.com|tunnelmole\.net)}"
mkdir -p "$STATE"

: "${TUNNEL_CMD:?请用 TUNNEL_CMD 指定转发进程命令}"

alive() {
  node -e "fetch('http://127.0.0.1:$PORT/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
}

start_server() {
  cd "$SITE_DIR" || exit 1
  PORT=$PORT setsid nohup node .output/server/index.mjs >> "$STATE/server.log" 2>&1 < /dev/null &
  echo $! > "$STATE/server.pid"
}

start_tunnel() {
  # shellcheck disable=SC2086
  setsid nohup $TUNNEL_CMD >> "$STATE/tunnel.log" 2>&1 < /dev/null &
  echo $! > "$STATE/tunnel.pid"
  sleep 20
  URL=$(grep -oE "$URL_PATTERN" "$STATE/tunnel.log" | tail -1)
  [ -n "$URL" ] && echo "$URL" > "$STATE/url.txt"
}

while true; do
  if ! alive; then
    [ -f "$STATE/server.pid" ] && kill "$(cat "$STATE/server.pid")" 2>/dev/null
    start_server
    sleep 6
  fi

  if [ -f "$STATE/tunnel.pid" ] && ! kill -0 "$(cat "$STATE/tunnel.pid")" 2>/dev/null; then
    start_tunnel
  elif [ ! -f "$STATE/tunnel.pid" ]; then
    start_tunnel
  fi

  sleep 20
done