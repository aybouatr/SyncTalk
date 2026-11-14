"""Delivers match results to the signaling service."""
import json
import os
from http.client import HTTPException
from urllib.request import Request, urlopen

from sessions import MatchSession

SIGNALING_URL = os.getenv("SIGNALING_URL", "http://signaling:8080").rstrip("/")
TIMEOUT_SECONDS = 3


class SignalingError(Exception):
    pass


def notify_match(session: MatchSession) -> None:
    request = Request(
        f"{SIGNALING_URL}/internal/match-created",
        data=json.dumps(session.to_dict()).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urlopen(request, timeout=TIMEOUT_SECONDS):
            pass
    except (OSError, HTTPException) as error:
        raise SignalingError(str(error)) from error
