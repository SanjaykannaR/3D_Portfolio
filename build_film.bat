@echo off
setlocal enabledelayedexpansion

REM Refresh PATH in case ffmpeg was just installed
for /f "tokens=2*" %%A in ('reg query "HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\Environment" /v Path 2^>nul') do set "SYS_PATH=%%B"
for /f "tokens=2*" %%A in ('reg query "HKCU\Environment" /v Path 2^>nul') do set "USR_PATH=%%B"
set "PATH=%SYS_PATH%;%USR_PATH%;%PATH%"

where ffmpeg >nul 2>nul
if errorlevel 1 (
  echo [ERROR] ffmpeg not found. Install with: winget install ffmpeg
  exit /b 1
)

if not exist "site\media" mkdir "site\media"

echo [1/4] Stitching clips 1-6 with 0.25s xfade, Veo delogo, and black crush...
ffmpeg -y ^
  -i "clips\clip1.mp4" ^
  -i "clips\clip2.mp4" ^
  -i "clips\clip3.mp4" ^
  -i "clips\clip4.mp4" ^
  -i "clips\clip5.mp4" ^
  -i "clips\clip6.mp4" ^
  -filter_complex "[0:v]fps=24,setpts=PTS-STARTPTS[v0];[1:v]fps=24,setpts=PTS-STARTPTS[v1];[2:v]fps=24,setpts=PTS-STARTPTS[v2];[3:v]fps=24,setpts=PTS-STARTPTS,delogo=x=1708:y=940:w=172:h=78[v3];[4:v]fps=24,setpts=PTS-STARTPTS,delogo=x=1708:y=940:w=172:h=78[v4];[5:v]fps=24,setpts=PTS-STARTPTS,delogo=x=1708:y=940:w=172:h=78[v5];[v0][v1]xfade=transition=fade:duration=0.25:offset=7.75[x1];[x1][v2]xfade=transition=fade:duration=0.25:offset=15.50[x2];[x2][v3]xfade=transition=fade:duration=0.25:offset=23.25[x3];[x3][v4]xfade=transition=fade:duration=0.25:offset=30.83[x4];[x4][v5]xfade=transition=fade:duration=0.25:offset=38.41,delogo=x=1858:y=1036:w=44:h=24,colorlevels=rimin=0.045:gimin=0.045:bimin=0.045[out]" ^
  -map "[out]" -an -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -movflags +faststart "film_master.mp4"

if errorlevel 1 exit /b 1

echo [2/4] Encoding desktop scroll-scrubbing video (1920x1080, crf 23, every frame keyframe -g 1)...
ffmpeg -y -i "film_master.mp4" -an -c:v libx264 -crf 23 -preset medium -g 1 -keyint_min 1 -pix_fmt yuv420p -movflags +faststart "site\media\film.mp4"
if errorlevel 1 exit /b 1

echo [3/4] Encoding mobile scroll-scrubbing video (1280x720, crf 24, every frame keyframe -g 1)...
ffmpeg -y -i "film_master.mp4" -an -vf "scale=1280:-2" -c:v libx264 -crf 24 -preset medium -g 1 -keyint_min 1 -pix_fmt yuv420p -movflags +faststart "site\media\film_mobile.mp4"
if errorlevel 1 exit /b 1

echo [4/4] Extracting poster.jpg...
ffmpeg -y -i "film_master.mp4" -frames:v 1 -q:v 2 "site\media\poster.jpg" -loglevel error

echo.
echo === Output Summary ===
ffprobe -v error -show_entries format=duration,size -of default=noprint_wrappers=1 "film_master.mp4"
for %%F in ("site\media\film.mp4" "site\media\film_mobile.mp4" "site\media\poster.jpg") do (
  echo %%~nxF : %%~zF bytes
)
