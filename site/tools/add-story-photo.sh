#!/bin/sh
# Add a photo to "Our story": makes a large copy (for the full-screen viewer) and a small one (for the page).
#   tools/add-story-photo.sh ~/Photos/first-trip.jpg 2015-trip
#   -> public/story/img/2015-trip.webp (1600 px) and 2015-trip-sm.webp (720 px)
# Then add to story/story.json:  { "src": "story/img/2015-trip.webp", "thumb": "story/img/2015-trip-sm.webp", "caption": "..." }
# Needs cwebp (brew install webp). The original photo is not changed.
set -e
src="$1"; name="$2"
[ -f "$src" ] && [ -n "$name" ] || { echo "usage: $0 <photo> <name>"; exit 1; }
dir="$(cd "$(dirname "$0")/.." && pwd)/public/story/img"; mkdir -p "$dir"
w=$(sips -g pixelWidth "$src" | awk '/pixelWidth/{print $2}'); h=$(sips -g pixelHeight "$src" | awk '/pixelHeight/{print $2}')
if [ "$h" -gt "$w" ]; then big="0 1600"; small="0 900"; else big="1600 0"; small="720 0"; fi
cwebp -quiet -q 74 -m 6 -metadata none -resize $big "$src" -o "$dir/$name.webp"
cwebp -quiet -q 70 -m 6 -metadata none -resize $small "$src" -o "$dir/$name-sm.webp"
du -h "$dir/$name.webp" "$dir/$name-sm.webp"
