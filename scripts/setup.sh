#!/usr/bin/env bash
# One-shot dependency reset for the React 19 + R3F v9 stack.
set -eu
cd "$(dirname "$0")/.."

echo "==> Stopping dev servers..."
pkill -f 'next dev' 2>/dev/null || true

echo "==> Cleaning old install..."
rm -rf node_modules package-lock.json .next

echo "==> Installing dependencies (legacy-peer-deps via .npmrc)..."
npm install

echo "==> Installed versions:"
node -e "console.log('  react:', require('react/package.json').version); console.log('  react-dom:', require('react-dom/package.json').version); console.log('  @react-three/fiber:', require('@react-three/fiber/package.json').version); console.log('  @react-three/drei:', require('@react-three/drei/package.json').version);"

echo "==> Building..."
npm run build

echo ""
echo "Setup complete! Start the dev server with:"
echo "  npm run dev"
