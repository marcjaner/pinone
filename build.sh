#!/bin/sh
set -eu
node version-assets.cjs --check
node --test *.test.cjs
rm -rf dist
mkdir dist
cp index.html *.js *.css dist/
cp -R files dist/
mkdir dist/videos
for id in charge current voltage capacitors breadboard uno servo; do
  cp "pilots/$id.mp4" "pilots/$id.vtt" dist/videos/
done
node configure-account.cjs
node scripts/social.cjs
