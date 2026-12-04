#!/bin/bash
DIR="$(cd "$(dirname "$0")" && pwd)"
PORT=4173
while lsof -i :"$PORT" >/dev/null 2>&1; do
  PORT=$((PORT + 1))
done
echo "========================================"
echo "  Kova Press 静态网站本地预览"
echo "  地址: http://127.0.0.1:$PORT"
echo "  关闭此窗口即可停止预览"
echo "========================================"
(sleep 1 && open "http://127.0.0.1:$PORT") &
if command -v python3 >/dev/null 2>&1; then
  python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$DIR/site"
elif command -v python >/dev/null 2>&1; then
  cd "$DIR/site" && python -m SimpleHTTPServer "$PORT"
else
  echo "未检测到 Python，请安装 Python 3 或将 site 文件夹拖入 Netlify Drop / Cloudflare Pages 预览。"
  read -r -p "按回车键退出..."
fi
