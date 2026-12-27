"""
Isolated SQLite SQL Sandbox Service.

Why this file exists:
Learners need to run real SQL queries (CREATE TABLE, INSERT, SELECT,
UPDATE, DELETE, JOIN, GROUP BY, CREATE INDEX, BEGIN, COMMIT, ROLLBACK)
and immediately see the database tables change.

Safety design:
We NEVER run sandbox queries against the application's real SQLite database.
Instead, we maintain a dedicated in-memory SQLite connection (`:memory:`)
pre-seeded with sample engineering tables (`users`, `orders`, `courses`).
If the learner wants a fresh start, they can reset the sandbox anytime.
"""

import sqlite3
import time
from typing import Any

from app.schemas.sandbox import SqlQueryResponse, SqlTableSnapshot


INITIAL_SEED_SQL = """
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL DEFAULT 'student'
);

CREATE TABLE courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    difficulty TEXT NOT NULL
);

CREATE TABLE enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    course_id INTEGER NOT NULL,
    progress_percent INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

INSERT INTO users (name, email, role) VALUES
    ('Sankarshan', 'sankarshan@example.com', 'student'),
    ('Aarav', 'aarav@example.com', 'student'),
    ('Priya', 'priya@example.com', 'mentor');

INSERT INTO courses (title, category, difficulty) VALUES
    ('Redis Internals', 'Databases', 'Beginner'),
    ('Java OOP & JVM', 'Languages', 'Beginner'),
    ('System Design Basics', 'Architecture', 'Intermediate');

INSERT INTO enrollments (user_id, course_id, progress_percent) VALUES
    (1, 1, 80),
    (1, 2, 100),
    (2, 1, 40),
    (3, 3, 95);
"""


class SqlSandboxManager:
    """Manages an isolated in-memory SQLite connection for SQL practice."""

    def __init__(self) -> None:
        self._connection: sqlite3.Connection = self._create_fresh_connection()

    def _create_fresh_connection(self) -> sqlite3.Connection:
        # check_same_thread=False allows FastAPI worker threads to use this
        # single in-memory sandbox connection safely for a local single-user app.
        conn = sqlite3.connect(":memory:", check_same_thread=False)
        conn.row_factory = sqlite3.Row
        conn.executescript(INITIAL_SEED_SQL)
        conn.commit()
        return conn

    def reset(self) -> list[SqlTableSnapshot]:
        """Reset the in-memory database back to its initial sample tables."""
        self._connection.close()
        self._connection = self._create_fresh_connection()
        return self.get_tables_snapshot()

    def get_tables_snapshot(self) -> list[SqlTableSnapshot]:
        """Read every user table and its current rows for live UI visualization."""
        cursor = self._connection.cursor()
        cursor.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
        )
        table_names = [row["name"] for row in cursor.fetchall()]

        snapshots: list[SqlTableSnapshot] = []
        for table_name in table_names:
            cursor.execute(f'SELECT * FROM "{table_name}" LIMIT 100;')
            rows_raw = cursor.fetchall()
            columns = [desc[0] for desc in cursor.description] if cursor.description else []
            rows_list: list[dict[str, Any]] = [dict(row) for row in rows_raw]
            snapshots.append(
                SqlTableSnapshot(
                    table_name=table_name,
                    columns=columns,
                    rows=rows_list,
                )
            )
        return snapshots

    def execute_query(self, sql_text: str, reset_first: bool = False) -> SqlQueryResponse:
        """Execute one or more SQL statements safely in the isolated sandbox."""
        if reset_first:
            self.reset()

        cleaned_sql = sql_text.strip()
        if not cleaned_sql:
            return SqlQueryResponse(
                success=False,
                message="Please enter a SQL query to run.",
                tables_snapshot=self.get_tables_snapshot(),
            )

        # Block SQLite PRAGMA/ATTACH commands that could touch local files.
        upper_sql = cleaned_sql.upper()
        if "ATTACH " in upper_sql or "DETACH " in upper_sql:
            return SqlQueryResponse(
                success=False,
                message="ATTACH and DETACH are disabled in the learning sandbox for safety.",
                tables_snapshot=self.get_tables_snapshot(),
            )

        start_time = time.perf_counter()
        cursor = self._connection.cursor()

        try:
            # Split multiple statements cleanly; if it's a single SELECT/EXPLAIN/WITH,
            # use execute() so we can return the result rows to the UI.
            statements = [stmt.strip() for stmt in cleaned_sql.split(";") if stmt.strip()]

            last_columns: list[str] = []
            last_rows: list[dict[str, Any]] = []
            total_affected = 0

            for statement in statements:
                cursor.execute(statement)
                if cursor.description is not None:
                    last_columns = [desc[0] for desc in cursor.description]
                    last_rows = [dict(row) for row in cursor.fetchall()]
                else:
                    if cursor.rowcount and cursor.rowcount > 0:
                        total_affected += cursor.rowcount

            # Commit automatically unless the user explicitly opened a transaction
            # with BEGIN and hasn't committed yet.
            if not self._connection.in_transaction:
                self._connection.commit()

            elapsed_ms = round((time.perf_counter() - start_time) * 1000.0, 2)

            return SqlQueryResponse(
                success=True,
                message="Query executed successfully.",
                columns=last_columns,
                rows=last_rows,
                rows_affected=total_affected,
                execution_time_ms=elapsed_ms,
                tables_snapshot=self.get_tables_snapshot(),
            )
        except sqlite3.Error as error:
            elapsed_ms = round((time.perf_counter() - start_time) * 1000.0, 2)
            return SqlQueryResponse(
                success=False,
                message=f"SQL Error: {error}",
                execution_time_ms=elapsed_ms,
                tables_snapshot=self.get_tables_snapshot(),
            )


sql_sandbox = SqlSandboxManager()
