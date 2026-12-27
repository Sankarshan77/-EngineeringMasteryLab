"""
Interactive Sandbox API Routes (SQLite SQL Sandbox & Redis CLI Simulator).
"""

from fastapi import APIRouter

from app.schemas.sandbox import (
    SqlQueryRequest,
    SqlQueryResponse,
    SqlTableSnapshot,
    RedisCommandRequest,
    RedisCommandResponse,
    RedisKeySnapshot,
)
from app.services.sql_sandbox_service import sql_sandbox
from app.services.redis_sandbox_service import redis_simulator

router = APIRouter(prefix="/sandbox", tags=["Sandboxes"])


@router.get("/sql/tables", response_model=list[SqlTableSnapshot])
def get_sql_tables() -> list[SqlTableSnapshot]:
    """Return the current tables and rows in the isolated SQL sandbox."""
    return sql_sandbox.get_tables_snapshot()


@router.post("/sql/execute", response_model=SqlQueryResponse)
def execute_sql_query(payload: SqlQueryRequest) -> SqlQueryResponse:
    """Run a SQL query in the isolated in-memory SQLite sandbox."""
    return sql_sandbox.execute_query(
        sql_text=payload.sql,
        reset_first=payload.reset_sandbox,
    )


@router.post("/sql/reset", response_model=list[SqlTableSnapshot])
def reset_sql_sandbox() -> list[SqlTableSnapshot]:
    """Reset the SQL sandbox to its initial sample tables."""
    return sql_sandbox.reset()


@router.get("/redis/keys", response_model=list[RedisKeySnapshot])
def get_redis_keys() -> list[RedisKeySnapshot]:
    """Return all active keys in the simulated Redis server."""
    return redis_simulator.get_snapshot()


@router.post("/redis/execute", response_model=RedisCommandResponse)
def execute_redis_command(payload: RedisCommandRequest) -> RedisCommandResponse:
    """Run a Redis CLI command against the local Redis simulator."""
    return redis_simulator.execute_command(
        raw_command=payload.command,
        reset_store=payload.reset_store,
    )
