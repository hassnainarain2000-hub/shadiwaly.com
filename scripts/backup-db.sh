#!/usr/bin/env bash
# Daily database backup for Shadiwaly.
# Run from the repo root, for example from cron:
#   0 3 * * * /path/to/shadiwaly/scripts/backup-db.sh >> /var/log/shadiwaly-backup.log 2>&1
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-$(cd "$(dirname "$0")/.." && pwd)/backups}"
CONTAINER="${PG_CONTAINER:-shadiwaly-postgres}"
DB_USER="${PG_USER:-shadiwaly}"
DB_NAME="${PG_DB:-shadiwaly}"
KEEP_DAYS="${KEEP_DAYS:-7}"

mkdir -p "$BACKUP_DIR"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
TARGET="$BACKUP_DIR/shadiwaly-$STAMP.sql.gz"

docker exec "$CONTAINER" pg_dump -U "$DB_USER" -d "$DB_NAME" --no-owner \
  | gzip -9 > "$TARGET"

echo "$(date -u +%FT%TZ) wrote $TARGET ($(du -h "$TARGET" | cut -f1))"

find "$BACKUP_DIR" -name 'shadiwaly-*.sql.gz' -mtime "+$KEEP_DAYS" -delete
