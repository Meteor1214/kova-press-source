@echo off
chcp 65001 >nul
setlocal
set "PORT=4173"
echo ========================================
echo   Kova Press 静态网站本地预览
echo   地址: http://127.0.0.1:%PORT%
echo   关闭此窗口即可停止预览
echo ========================================
where py >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:%PORT%"
  py -3 -m http.server %PORT% --bind 127.0.0.1 --directory "%~dp0site"
  goto :end
)
where python >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:%PORT%"
  python -m http.server %PORT% --bind 127.0.0.1 --directory "%~dp0site"
  goto :end
)
where npx >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:%PORT%"
  npx --yes serve -l %PORT% "%~dp0site"
  goto :end
)
echo 未检测到 Python 或 Node.js。
echo 你也可以直接把 site 文件夹拖到 https://app.netlify.com/drop 免费生成在线链接查看。
pause
:end
