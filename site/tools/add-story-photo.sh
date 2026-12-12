#!/bin/sh
# Add a photo to "Our story": makes a large copy (for the full-screen viewer) and a small one (for the page).
#   tools/add-story-photo.sh ~/Photos/first-trip.jpg 2015-trip
#   -> public/story/img/2015-trip.webp (up to 1400 px) and 2015-trip-sm.webp (about 600 px)
# Then add to story/story.json:  { "src": "story/img/2015-trip.webp", "thumb": "story/img/2015-trip-sm.webp", "caption": "..." }
# Photos are never enlarged beyond their real size. Needs cwebp (brew install webp). The original is not changed.
set -e
src="$1"; name="$2"
[ -f "$src" ] && [ -n "$name" ] || { echo "usage: $0 <photo> <name>"; exit 1; }
dir="$(cd "$(dirname "$0")/.." && pwd)/public/story/img"; mkdir -p "$dir"
w=$(sips -g pixelWidth "$src" | awk '/pixelWidth/{print $2}'); h=$(sips -g pixelHeight "$src" | awk '/pixelHeight/{print $2}')
long=$(( w > h ? w : h )); big=$(( long < 1400 ? long : 1400 )); small=$(( long < 640 ? long : 640 ))
if [ "$h" -gt "$w" ]; then B="0 $big"; S="0 $small"; else B="$big 0"; S="$small 0"; fi
cwebp -quiet -q 70 -m 6 -metadata none -resize $B "$src" -o "$dir/$name.webp"
cwebp -quiet -q 62 -m 6 -metadata none -resize $S "$src" -o "$dir/$name-sm.webp"
du -h "$dir/$name.webp" "$dir/$name-sm.webp"
