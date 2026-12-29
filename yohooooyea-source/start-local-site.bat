@echo off
title SHARP-TRADER local copy (192.168.0.105:8000)
cd /d "%~dp0live-site"
echo Serving the local copy at http://192.168.0.105:8000/  (same Wi-Fi phones can open it)
echo Loopback also works on this PC via http://192.168.0.105:8000/  (Ctrl+C to stop)
python -m http.server 8000 --bind 192.168.0.105
