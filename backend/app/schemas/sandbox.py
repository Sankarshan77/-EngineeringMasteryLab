"""
Pydantic Schemas for the SQL Sandbox and Redis Simulator.
"""

from typing import Any
from pydantic import BaseModel, Field


class SqlQueryRequest(BaseModel):
    """SQL statement(s) submitted by the learner in the Database Studio."""

    sql: str = Field(..., min_length=1, max_length=4000)
    reset_sandbox: bool = Field(default=False)


class SqlTableSnapshot(BaseModel):
    """Represents the current rows and columns of a single SQLite table."""

    table_name: str
    columns: list[str]
    rows: list[dict[str, Any]]


class SqlQueryResponse(BaseModel):
    """Result of executing a SQL query in the isolated sandbox."""

    success: bool
    message: str
    columns: list[str] = []
    rows: list[dict[str, Any]] = []
    rows_affected: int = 0
    execution_time_ms: float = 0.0
    tables_snapshot: list[SqlTableSnapshot] = []
    is_simulation_note: str = (
        "Executed against an isolated in-memory SQLite sandbox database."
    )


class RedisCommandRequest(BaseModel):
    """A single Redis CLI command entered by the learner."""

    command: str = Field(..., min_length=1, max_length=500)
    reset_store: bool = Field(default=False)


class RedisKeySnapshot(BaseModel):
    """Represents one key currently stored in the simulated Redis server."""

    key: str
    data_type: str
    value: Any
    ttl_seconds: int


class RedisCommandResponse(BaseModel):
    """Result of running a simulated Redis CLI command."""

    success: bool
    command: str
    output: str
    internal_explanation: str
    store_snapshot: list[RedisKeySnapshot]
    is_simulation_note: str = (
        "Local Redis engine simulation (no external Redis server required)."
    )
