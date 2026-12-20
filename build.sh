#!/bin/sh
set -eu
node version-assets.cjs --check
node --test *.test.cjs
rm -rf dist
mkdir dist
cp index.html *.js *.css dist/
cp -R files dist/
node configure-account.cjs
node scripts/social.cjs
