import json
import logging
from urllib.request import Request, urlopen

logger = logging.getLogger(__name__)


def save_feedback(content: str, user_id: str, service_url: str) -> None:
    try:
        request = Request(
            f"{service_url.rstrip('/')}/api/Feedback/{user_id}",
            data=json.dumps({"content": content}).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
            },
            method="PUT",
        )
        with urlopen(request, timeout=10):
            pass
    except Exception:
        logger.exception("Failed to save AI feedback")
