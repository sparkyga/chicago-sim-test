#!/bin/bash
# all: builds the pages of every part again from the lines that are kept in .v2/photos/lines, after the book has learnt a new word. Half a minute a part.   . .v2/setup; .v2/photos/all.sh [part …]
cd "$(dirname "$0")/../.."; P=("$@"); [ ${#P[@]} = 0 ] && P=($(ls .v2/photos/lines | sed 's/[^a-z].*//' | sort -u))
for p in "${P[@]}"; do KEPT=1 .venv/bin/python .v2/photos/book.py "$p" | tail -1 | cut -d/ -f4- | cut -c1-110; done
