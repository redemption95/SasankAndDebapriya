#!/bin/sh
# Compress a photo for the site as WebP.
#   tools/add-photo.sh ~/Downloads/sasank.jpg sasank        -> public/img/sasank.webp (480px square crop source)
#   tools/add-photo.sh ~/Downloads/beach.jpg beach 1400     -> public/img/beach.webp (1400px wide)
# Needs cwebp (brew install webp). The original stays where it is.
set -e
src="$1"; name="$2"; width="${3:-480}"
[ -f "$src" ] && [ -n "$name" ] || { echo "usage: $0 <photo> <name> [width]"; exit 1; }
out="$(cd "$(dirname "$0")/.." && pwd)/public/img/$name.webp"
cwebp -quiet -q 72 -m 6 -metadata none -resize "$width" 0 "$src" -o "$out"
echo "$out  $(du -h "$out" | cut -f1)"
