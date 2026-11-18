import httpx

from app.core.config import settings


async def get_partner_ids(user_id: str) -> list[int]:
    """Fetch partner IDs; let the caller handle HTTP and connection failures."""
    base_url = settings.USER_MANAGEMENT_SERVICE_URL.rstrip("/")

    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{base_url}/internal/partners/{user_id}",
            timeout=5.0,
        )
        response.raise_for_status()
        if response.status_code == 204:
            return []
        return response.json()
