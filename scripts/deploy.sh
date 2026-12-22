#!/bin/sh
# Publishes dist/ as the only commit of the gh-pages branch.
set -e
url=$(git remote get-url origin)
name=$(git config user.name)
email=$(git config user.email)
rm -rf dist/.git
cd dist
git init -q -b gh-pages
git add -A
git -c user.name="$name" -c user.email="$email" commit -q -m "Deploy"
git push -q -f "$url" gh-pages
rm -rf .git
