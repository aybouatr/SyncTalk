from math import ceil
from threading import Lock
from time import monotonic

from fastapi import HTTPException


MAX_REQUESTS = 2
WINDOW_SECONDS = 60

# Each user has a request count and a window expiration time.
requests_by_user: dict[str, tuple[int, float]] = {}
lock = Lock()


def check_rate_limit(user_id: str) -> None:
    with lock:
        now = monotonic()

        # Remove expired counters so inactive users do not stay in memory.
        expired_users = []
        for user in requests_by_user:
            user_requests = requests_by_user[user]
            expires_at = user_requests[1]
            if expires_at <= now:
                expired_users.append(user)

        for user in expired_users:
            del requests_by_user[user]

        if user_id in requests_by_user:
            user_requests = requests_by_user[user_id]
            count = user_requests[0]
            expires_at = user_requests[1]
        else:
            count = 0
            expires_at = now + WINDOW_SECONDS

        if count >= MAX_REQUESTS:
            remaining_seconds = expires_at - now
            retry_after = ceil(remaining_seconds)
            raise HTTPException(
                status_code=429,
                detail="Too many feedback requests. Please try again later.",
                headers={"Retry-After": str(retry_after)},
            )

        requests_by_user[user_id] = (count + 1, expires_at)
