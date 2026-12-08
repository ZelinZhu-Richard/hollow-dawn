#!/bin/bash
# usage: sheet.sh <out-tag> clip1 clip2 ...   -> capture/sheet-<tag>.png (4 stills per clip, one row each)
cd "$(dirname "$0")"; tag=$1; shift
t=$(mktemp -d); for f in "$@"; do cp preview/$f-*.png "$t"/; done
n=$#; (cd "$t" && ffmpeg -y -loglevel error -pattern_type glob -i '*.png' -vf "scale=480:-1,drawtext=text='%{metadata\:lavf.image2dec.source_basename}':fontcolor=yellow:fontsize=20:x=6:y=6,tile=4x$n" -frames:v 1 "$OLDPWD/sheet-$tag.png"); rm -rf "$t"
