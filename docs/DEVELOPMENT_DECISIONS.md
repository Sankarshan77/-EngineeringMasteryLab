# Development Decisions

1. **SQLite over PostgreSQL for initial setup**: Zero external installation required; works immediately on any Windows/Mac/Linux machine while still teaching real SQL & SQLAlchemy ORM.
2. **In-memory SQLite Sandbox**: Keeps learner SQL experiments 100% isolated from the app's persistent progress database.
3. **Local Redis & Security Simulations**: Clearly labelled simulations let learners practice Redis CLI and SQLi/XSS safely without needing Docker/Redis installed or risking real systems.
4. **Deterministic Concept Evaluator**: Interview and Explain-It-Yourself modes work 100% offline with zero paid API keys.
5. **Beginner-Friendly Code Style**: Explicit variable names, small focused functions, and comments explaining *why* decisions were made.
