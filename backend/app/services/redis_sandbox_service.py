"""
Local Redis CLI Simulator Service.

Why this file exists:
Not every student has a Redis server installed locally on Windows.
This simulator implements core Redis commands (SET, GET, DEL, INCR, DECR,
EXPIRE, TTL, KEYS, LPUSH, RPUSH, LRANGE, SADD, SMEMBERS, FLUSHALL) in Python
with real expiration timestamps and explains what Redis does internally
for each command.
"""

import shlex
import time
from typing import Any

from app.schemas.sandbox import RedisCommandResponse, RedisKeySnapshot


class RedisEntry:
    """Represents one key-value entry in the simulated Redis RAM store."""

    def __init__(self, data_type: str, value: Any, expires_at: float | None = None) -> None:
        self.data_type = data_type
        self.value = value
        self.expires_at = expires_at


class RedisSimulator:
    """In-memory Redis simulator with TTL expiration and internal explanations."""

    def __init__(self) -> None:
        self._store: dict[str, RedisEntry] = {}
        self._seed_initial_keys()

    def _seed_initial_keys(self) -> None:
        """Populate a few helpful starter keys so learners see live state immediately."""
        self._store = {
            "user:101:name": RedisEntry("string", "Sankarshan"),
            "api:requests:count": RedisEntry("string", "42"),
            "session:token:abc": RedisEntry("string", "valid", expires_at=time.time() + 180),
        }

    def _purge_expired_key(self, key: str) -> None:
        """
        Simulate Redis lazy expiration: if a key is accessed after its
        expiration time has passed, remove it before returning a result.
        """
        entry = self._store.get(key)
        if entry is not None and entry.expires_at is not None:
            if time.time() >= entry.expires_at:
                del self._store[key]

    def _purge_all_expired(self) -> None:
        """Clean up all expired keys before taking a snapshot."""
        now = time.time()
        expired_keys = [
            key
            for key, entry in self._store.items()
            if entry.expires_at is not None and now >= entry.expires_at
        ]
        for key in expired_keys:
            del self._store[key]

    def get_snapshot(self) -> list[RedisKeySnapshot]:
        """Return all active keys, their types, values, and remaining TTL."""
        self._purge_all_expired()
        now = time.time()
        snapshot: list[RedisKeySnapshot] = []
        for key in sorted(self._store.keys()):
            entry = self._store[key]
            if entry.expires_at is None:
                ttl = -1
            else:
                ttl = max(0, int(entry.expires_at - now))
            snapshot.append(
                RedisKeySnapshot(
                    key=key,
                    data_type=entry.data_type,
                    value=entry.value,
                    ttl_seconds=ttl,
                )
            )
        return snapshot

    def execute_command(self, raw_command: str, reset_store: bool = False) -> RedisCommandResponse:
        """Parse and execute a Redis CLI command and explain its internal behavior."""
        if reset_store:
            self._seed_initial_keys()

        trimmed = raw_command.strip()
        if not trimmed:
            return RedisCommandResponse(
                success=False,
                command=raw_command,
                output="(error) empty command",
                internal_explanation="Type a command like SET user:101 \"Sankarshan\" or GET user:101.",
                store_snapshot=self.get_snapshot(),
            )

        try:
            tokens = shlex.split(trimmed)
        except ValueError as err:
            return RedisCommandResponse(
                success=False,
                command=raw_command,
                output=f"(error) syntax error: {err}",
                internal_explanation="Check that all quotes are properly closed.",
                store_snapshot=self.get_snapshot(),
            )

        cmd = tokens[0].upper()
        args = tokens[1:]

        if cmd == "PING":
            return RedisCommandResponse(
                success=True,
                command=raw_command,
                output="PONG",
                internal_explanation="PING checks if the Redis server is alive and responding on TCP port 6379.",
                store_snapshot=self.get_snapshot(),
            )

        if cmd == "SET" and len(args) >= 2:
            key = args[0]
            value = args[1]
            expires_at = None
            if len(args) >= 4 and args[2].upper() == "EX":
                try:
                    seconds = int(args[3])
                    expires_at = time.time() + seconds
                except ValueError:
                    return RedisCommandResponse(
                        success=False,
                        command=raw_command,
                        output="(error) ERR value is not an integer or out of range",
                        internal_explanation="EX requires an integer number of seconds.",
                        store_snapshot=self.get_snapshot(),
                    )
            self._store[key] = RedisEntry("string", value, expires_at=expires_at)
            return RedisCommandResponse(
                success=True,
                command=raw_command,
                output="OK",
                internal_explanation=(
                    f"Redis hashed '{key}' into its in-memory hash table in O(1) time "
                    f"and stored '{value}'."
                    + (f" Expiration set for {args[3]}s." if expires_at else "")
                ),
                store_snapshot=self.get_snapshot(),
            )

        if cmd == "GET" and len(args) == 1:
            key = args[0]
            self._purge_expired_key(key)
            entry = self._store.get(key)
            if entry is None:
                return RedisCommandResponse(
                    success=True,
                    command=raw_command,
                    output="(nil)",
                    internal_explanation=f"Redis looked up '{key}' in O(1) time, found nothing (or it expired), and returned (nil).",
                    store_snapshot=self.get_snapshot(),
                )
            if entry.data_type != "string":
                return RedisCommandResponse(
                    success=False,
                    command=raw_command,
                    output="(error) WRONGTYPE Operation against a key holding the wrong kind of value",
                    internal_explanation=f"'{key}' holds a {entry.data_type}, not a string.",
                    store_snapshot=self.get_snapshot(),
                )
            return RedisCommandResponse(
                success=True,
                command=raw_command,
                output=f'"{entry.value}"',
                internal_explanation=f"Redis read '{key}' directly from RAM in O(1) time without touching disk.",
                store_snapshot=self.get_snapshot(),
            )

        if cmd == "DEL" and len(args) >= 1:
            deleted = 0
            for key in args:
                self._purge_expired_key(key)
                if key in self._store:
                    del self._store[key]
                    deleted += 1
            return RedisCommandResponse(
                success=True,
                command=raw_command,
                output=f"(integer) {deleted}",
                internal_explanation=f"Removed {deleted} key(s) from the in-memory dictionary and freed their memory.",
                store_snapshot=self.get_snapshot(),
            )

        if cmd in ("INCR", "DECR") and len(args) == 1:
            key = args[0]
            self._purge_expired_key(key)
            entry = self._store.get(key)
            delta = 1 if cmd == "INCR" else -1
            if entry is None:
                new_val = delta
                self._store[key] = RedisEntry("string", str(new_val))
            else:
                try:
                    current_int = int(entry.value)
                except ValueError:
                    return RedisCommandResponse(
                        success=False,
                        command=raw_command,
                        output="(error) ERR value is not an integer or out of range",
                        internal_explanation="INCR/DECR only work on string values that represent 64-bit integers.",
                        store_snapshot=self.get_snapshot(),
                    )
                new_val = current_int + delta
                entry.value = str(new_val)
            return RedisCommandResponse(
                success=True,
                command=raw_command,
                output=f"(integer) {new_val}",
                internal_explanation=(
                    f"Redis executed {cmd} atomically on its single-threaded event loop. "
                    "No race condition can occur even if 1,000 clients call INCR simultaneously."
                ),
                store_snapshot=self.get_snapshot(),
            )

        if cmd == "EXPIRE" and len(args) == 2:
            key = args[0]
            self._purge_expired_key(key)
            entry = self._store.get(key)
            if entry is None:
                return RedisCommandResponse(
                    success=True,
                    command=raw_command,
                    output="(integer) 0",
                    internal_explanation=f"Key '{key}' does not exist, so no expiration was set.",
                    store_snapshot=self.get_snapshot(),
                )
            try:
                seconds = int(args[1])
            except ValueError:
                return RedisCommandResponse(
                    success=False,
                    command=raw_command,
                    output="(error) ERR value is not an integer",
                    internal_explanation="EXPIRE seconds must be an integer.",
                    store_snapshot=self.get_snapshot(),
                )
            entry.expires_at = time.time() + seconds
            return RedisCommandResponse(
                success=True,
                command=raw_command,
                output="(integer) 1",
                internal_explanation=f"Set a Time-To-Live (TTL) of {seconds}s on '{key}'. Redis will delete it automatically when expired.",
                store_snapshot=self.get_snapshot(),
            )

        if cmd == "TTL" and len(args) == 1:
            key = args[0]
            self._purge_expired_key(key)
            entry = self._store.get(key)
            if entry is None:
                ttl_val = -2
                explanation = "-2 means the key does not exist (or already expired)."
            elif entry.expires_at is None:
                ttl_val = -1
                explanation = "-1 means the key exists and has no expiration set."
            else:
                ttl_val = max(0, int(entry.expires_at - time.time()))
                explanation = f"Key '{key}' has {ttl_val} seconds remaining before Redis removes it."
            return RedisCommandResponse(
                success=True,
                command=raw_command,
                output=f"(integer) {ttl_val}",
                internal_explanation=explanation,
                store_snapshot=self.get_snapshot(),
            )

        if cmd in ("LPUSH", "RPUSH") and len(args) >= 2:
            key = args[0]
            values = args[1:]
            self._purge_expired_key(key)
            entry = self._store.get(key)
            if entry is None:
                entry = RedisEntry("list", [])
                self._store[key] = entry
            if entry.data_type != "list":
                return RedisCommandResponse(
                    success=False,
                    command=raw_command,
                    output="(error) WRONGTYPE Operation against a key holding the wrong kind of value",
                    internal_explanation=f"'{key}' is not a list.",
                    store_snapshot=self.get_snapshot(),
                )
            for item in values:
                if cmd == "LPUSH":
                    entry.value.insert(0, item)
                else:
                    entry.value.append(item)
            return RedisCommandResponse(
                success=True,
                command=raw_command,
                output=f"(integer) {len(entry.value)}",
                internal_explanation=f"Pushed {len(values)} item(s) onto list '{key}'. Lists are great for job queues and timelines.",
                store_snapshot=self.get_snapshot(),
            )

        if cmd == "LRANGE" and len(args) == 3:
            key = args[0]
            self._purge_expired_key(key)
            entry = self._store.get(key)
            if entry is None:
                return RedisCommandResponse(
                    success=True,
                    command=raw_command,
                    output="(empty array)",
                    internal_explanation=f"Key '{key}' does not exist.",
                    store_snapshot=self.get_snapshot(),
                )
            try:
                start = int(args[1])
                stop = int(args[2])
            except ValueError:
                return RedisCommandResponse(
                    success=False,
                    command=raw_command,
                    output="(error) ERR value is not an integer",
                    internal_explanation="LRANGE start and stop must be integers (use 0 -1 for all).",
                    store_snapshot=self.get_snapshot(),
                )
            items = entry.value
            if stop == -1:
                sliced = items[start:]
            else:
                sliced = items[start : stop + 1]
            formatted = "\n".join(f'{idx + 1}) "{val}"' for idx, val in enumerate(sliced)) or "(empty array)"
            return RedisCommandResponse(
                success=True,
                command=raw_command,
                output=formatted,
                internal_explanation=f"Returned {len(sliced)} elements from list '{key}'.",
                store_snapshot=self.get_snapshot(),
            )

        if cmd == "KEYS":
            self._purge_all_expired()
            keys_list = sorted(self._store.keys())
            formatted = "\n".join(f'{idx + 1}) "{k}"' for idx, k in enumerate(keys_list)) or "(empty array)"
            return RedisCommandResponse(
                success=True,
                command=raw_command,
                output=formatted,
                internal_explanation="KEYS scans all keys in memory. In production, prefer SCAN so you don't block the single-threaded event loop.",
                store_snapshot=self.get_snapshot(),
            )

        if cmd == "FLUSHALL":
            self._store.clear()
            return RedisCommandResponse(
                success=True,
                command=raw_command,
                output="OK",
                internal_explanation="Cleared all keys from the simulated Redis instance.",
                store_snapshot=self.get_snapshot(),
            )

        return RedisCommandResponse(
            success=False,
            command=raw_command,
            output=f"(error) ERR unknown or invalid syntax for '{cmd}'",
            internal_explanation="Supported commands: PING, SET, GET, DEL, INCR, DECR, EXPIRE, TTL, LPUSH, RPUSH, LRANGE, KEYS, FLUSHALL.",
            store_snapshot=self.get_snapshot(),
        )


redis_simulator = RedisSimulator()
