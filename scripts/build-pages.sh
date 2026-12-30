#!/usr/bin/env bash
# Builds the site for GitHub Pages, where it lives under /blaut-new/ instead of the domain root.
set -e
npx tsc
npx vite build --base=/blaut-new/ --outDir dist-pages --emptyOutDir
cd dist-pages
# Pages has no rewrite rules: give known pages their own file, and send the rest through 404.html.
for page in 404 demo how-it-works connect; do cp index.html "$page.html"; done
touch .nojekyll
