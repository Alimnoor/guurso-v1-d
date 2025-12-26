#!/bin/sh

# Exit immediately if a command exits with a non-zero status
set -e

echo "🚀 Starting Next.js frontend..."

# If node_modules is missing, install dependencies (useful for dev)
if [ ! -d "node_modules" ]; then
  echo "Installing node modules..."
  npm install
fi

# Start the Next.js development server
npm run dev
