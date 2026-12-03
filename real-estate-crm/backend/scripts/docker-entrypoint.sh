#!/usr/bin/env sh
set -e

# Seed the admin user once on container startup.
# The script is safe to run repeatedly because seed-admin.js is idempotent.
npm run seed

exec "$@"
