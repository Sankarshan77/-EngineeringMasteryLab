"""
Database Connection and Session Management.

Why this file exists:
SQLAlchemy needs an 'Engine' (the connection pool to SQLite) and a
'SessionLocal' factory (which creates a fresh database session per API request).
Using a generator function (`get_database_session`) guarantees that every
database session is cleanly closed after a request finishes, even if an error occurs.
"""

from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker, Session

from app.core.config import settings


# SQLite normally restricts a connection to the thread that created it.
# FastAPI may handle requests across worker threads, so we disable that
# check for local SQLite development.
database_engine = create_engine(
    settings.database_url,
    connect_args={"check_same_thread": False},
)

# Each API request gets its own session with autocommit=False so
# changes are only saved when we explicitly call session.commit().
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=database_engine,
)

# All SQLAlchemy ORM models inherit from this Base class.
Base = declarative_base()


def get_database_session() -> Generator[Session, None, None]:
    """
    Provide a database session for a single FastAPI request.

    FastAPI calls this dependency before the route handler runs and
    executes the `finally` block after the response is returned.
    """
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


def create_all_database_tables() -> None:
    """Create all tables defined by our SQLAlchemy models if they do not exist."""
    Base.metadata.create_all(bind=database_engine)
