#!/usr/bin/env bash
set -euo pipefail

npm ci --no-audit --no-fund
git diff --exit-code -- package.json package-lock.json
: "${CASAI_REVIEW_FFMPEG:?Select the verified LGPL FFmpeg executable}"
mkdir -p .cache/native-install
echo '{"name":"casai-native-gate","version":"1.0.0","private":true}' > .cache/native-install/package.json
(cd .cache/native-install && npm install --save-exact --no-audit --no-fund node-av@npm:node-av-lgpl@7.1.0 && npm audit signatures --json > signatures.json)
node -e "require('node:fs').symlinkSync(require('node:path').resolve('.cache/native-install/node_modules/node-av'), 'node_modules/node-av', 'junction')"
npm run test:native:release
node --import tsx/esm --test tests/fixtures/phase6-ab-evaluation.mjs
npm run test:matrix:native
if [[ -z "${CASAI_REVIEW_CHROMIUM:-}" ]]; then
  npx --no-install playwright install chromium
fi
# Exercise the installed package and Chromium on each platform. The full recorder corpus
# runs separately in browsers with the required WebCodecs configurations.
npm run test:package
