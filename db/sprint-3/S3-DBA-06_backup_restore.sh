#!/usr/bin/env bash
# S3-DBA-06  Backup / restore / verify for the Hope, Inc. database (PostgreSQL)
#
#   ./S3-DBA-06_backup_restore.sh backup  [dbname] [backup_dir]
#   ./S3-DBA-06_backup_restore.sh restore <dump_file> <new_dbname>
#   ./S3-DBA-06_backup_restore.sh verify  <dbname_a> <dbname_b>
#
# Defaults: dbname = hope, backup_dir = ./backups
# Connection: the usual PGHOST, PGPORT, PGUSER, PGPASSWORD (or ~/.pgpass) variables.
#
# restore NEVER overwrites a database: it creates <new_dbname> and refuses if it
# already exists. To replace the live database, restore under a new name, run
# "verify", then rename or switch over yourself.
#
# Windows (no bash): the same three steps by hand in cmd / PowerShell
#   pg_dump -Fc -f hope.dump hope
#   createdb hope_restored  &&  pg_restore -d hope_restored --no-owner hope.dump
#   psql -d hope_restored -c "SELECT count(*) FROM audit_log"
#
# Notes
#  * The dump is custom format (-Fc): compressed, and pg_restore can pick parts of it.
#  * Everything is in it: tables, the *_active views, functions, triggers, audit_log.
#  * pg_restore loads the data first and creates triggers afterwards, so restoring does
#    not write stamps or audit_log rows. The stamp columns and audit_log come back exactly
#    as they were.
#  * Backups contain personal data (birth dates, salaries; Data Privacy Act of 2012).
#    The backup folder is created readable by its owner only (chmod 700 / 600).

set -euo pipefail

# Tables compared by "verify" (audit_log included)
TABLES="employee department job jobhistory customer sales salesdetail product payment pricehist audit_log app_user"

usage() { sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'; exit 1; }

cmd="${1:-}"; [ -n "$cmd" ] || usage
shift

case "$cmd" in
  backup)
    db="${1:-hope}"
    dir="${2:-./backups}"
    mkdir -p "$dir"; chmod 700 "$dir"
    file="$dir/${db}_$(date +%Y%m%d_%H%M%S).dump"
    pg_dump -Fc --no-owner -f "$file" "$db"
    chmod 600 "$file"
    pg_restore --list "$file" > /dev/null          # fails if the file is unreadable
    echo "Backup written: $file ($(du -h "$file" | cut -f1))"
    ;;

  restore)
    [ $# -eq 2 ] || usage
    file="$1"; target="$2"
    [ -f "$file" ] || { echo "No such file: $file" >&2; exit 1; }
    exists=$(psql -d postgres -Atc "SELECT 1 FROM pg_database WHERE datname = '$target'")
    if [ -n "$exists" ]; then
      echo "Database '$target' already exists. Restore into a new name." >&2
      exit 1
    fi
    createdb "$target"
    pg_restore --no-owner --exit-on-error -d "$target" "$file"
    echo "Restored $file into database '$target'. Run: $0 verify <original_db> $target"
    ;;

  verify)
    [ $# -eq 2 ] || usage
    a="$1"; b="$2"; bad=0
    printf '%-14s %10s %10s\n' table "$a" "$b"
    for t in $TABLES; do
      # app_user may not exist in both databases
      ca=$(psql -d "$a" -Atc "SELECT count(*) FROM $t" 2>/dev/null || echo "-")
      cb=$(psql -d "$b" -Atc "SELECT count(*) FROM $t" 2>/dev/null || echo "-")
      flag=""; [ "$ca" = "$cb" ] || { flag="  <-- DIFFERENT"; bad=1; }
      printf '%-14s %10s %10s%s\n' "$t" "$ca" "$cb" "$flag"
    done
    # soft-delete flags and stamps must match too, not only the row counts
    ha=$(psql -d "$a" -Atc "SELECT md5(string_agg(empno||is_deleted||coalesce(stamp,''), ',' ORDER BY empno)) FROM employee")
    hb=$(psql -d "$b" -Atc "SELECT md5(string_agg(empno||is_deleted||coalesce(stamp,''), ',' ORDER BY empno)) FROM employee")
    if [ "$ha" = "$hb" ]; then echo "employee is_deleted + stamp checksum: match"
    else echo "employee is_deleted + stamp checksum: DIFFERENT"; bad=1; fi
    [ "$bad" -eq 0 ] && echo "VERIFY OK" || { echo "VERIFY FAILED"; exit 1; }
    ;;

  *) usage ;;
esac
