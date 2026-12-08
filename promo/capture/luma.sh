#!/bin/bash
# per-frame mean luma of a footage clip, as a sparkline-ish table: frame yavg
ffprobe -v error -f lavfi -i "movie=public/footage/$1.mp4,signalstats" -show_entries frame_tags=lavfi.signalstats.YAVG -of csv=p=0 | awk '{printf "%d:%.0f ", NR-1, $1} END {print ""}'
