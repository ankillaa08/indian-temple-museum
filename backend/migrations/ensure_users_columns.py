"""
Small migration helper to add missing columns to `users` table when running against MySQL.
This script will:
  - Connect to the database using the same engine as the app
  - Check for columns `last_login`, `last_logout`, `session_duration`
  - Add any missing columns with safe SQL

Run:
  cd backend
  python migrations/ensure_users_columns.py

NOTE: This is intentionally minimal; please review the SQL and back up your DB if needed.
"""

from app.core.database import initialize_engine
from sqlalchemy import text
import os


def ensure_columns():
    engine = initialize_engine()

    # Column checks in MySQL can be done via information_schema
    # For SQLite, SQLAlchemy will raise if schema mismatch; we'll only attempt alter for MySQL
    if 'sqlite' in os.getenv('DATABASE_URL', '').lower():
        print('SQLite detected; skipping alter-table migrations (SQLite schema will be created by create_all).')
        return True

    # MySQL migration
    with engine.connect() as conn:
        db_name = os.getenv('DATABASE_NAME', 'temple_museum')

        # Query existing columns for `users` table
        query = text("""
            SELECT COLUMN_NAME FROM information_schema.columns
            WHERE table_schema = :db AND table_name = 'users';
        """)

        result = conn.execute(query, {'db': db_name})
        existing_cols = {row[0] for row in result}

        print('Existing columns on users table:', existing_cols)

        # Prepare alters
        alters = []
        if 'last_login' not in existing_cols:
            alters.append("ADD COLUMN last_login DATETIME NULL")
        if 'last_logout' not in existing_cols:
            alters.append("ADD COLUMN last_logout DATETIME NULL")
        if 'session_duration' not in existing_cols:
            # Using DOUBLE type for session duration; adjust per your need
            alters.append("ADD COLUMN session_duration DOUBLE DEFAULT 0.0")

        if not alters:
            print('All required columns exist. No changes made.')
            return True

        sql = "ALTER TABLE users " + ", ".join(alters)
        print('Running SQL:', sql)

        try:
            conn.execute(text(sql))
            print('Migration applied successfully.')
            return True
        except Exception as e:
            print('Failed to apply migration:', e)
            return False


if __name__ == '__main__':
    ok = ensure_columns()
    if not ok:
        raise SystemExit(1)
    else:
        print('Done')
