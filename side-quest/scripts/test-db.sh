#!/usr/bin/env bash
# Runs migrations and RLS checks on a throwaway database.
# Needs a local Postgres 15+. Connection comes from the usual PGHOST, PGPORT
# and PGUSER variables (defaults: local socket, user postgres).
set -euo pipefail
cd "$(dirname "$0")/.."
export PGUSER="${PGUSER:-postgres}"
DB="side_quest_test_$$"
psql -d postgres -q -c "create database $DB" >/dev/null
trap 'psql -d postgres -q -c "drop database if exists $DB" >/dev/null' EXIT
args=(-d "$DB" -q -v ON_ERROR_STOP=1 -f supabase/tests/00_stub_supabase.sql)
for f in supabase/migrations/*.sql; do args+=(-f "$f"); done
for f in supabase/tests/sq*.sql; do args+=(-f "$f"); done
psql "${args[@]}"
echo "Database checks passed."
