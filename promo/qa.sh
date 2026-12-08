#!/bin/bash
# qa.sh <video> <tag> f1 f2 ...  -> out/qa/<tag>.png contact sheet (4 cols, frame numbers burned in)
v=$1; tag=$2; shift 2
sel=$(printf "eq(n\\\\,%s)+" "$@"); sel=${sel%+}
n=$#; rows=$(( (n + 3) / 4 ))
ffmpeg -y -loglevel error -i "$v" -vf "select='$sel',scale=640:-1,drawtext=text='%{n}':fontcolor=yellow:fontsize=26:x=8:y=8:box=1:boxcolor=black@0.5,tile=4x$rows" -fps_mode passthrough -frames:v 1 out/qa/$tag.png
