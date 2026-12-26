@echo off
chcp 65001 >nul
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  echo [X] 没找到 Python，请先装 Python 3，或用 GitHub Pages 发布本文件夹。
  pause
  exit /b
)
echo 本地服务已启动：http://localhost:8080/index.html
echo 这个窗口不要关，关掉服务就停了。
start "" http://localhost:8080/index.html
python serve.py 8080
pause
