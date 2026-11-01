import os


class Settings:
    SERVICE_NAME: str = os.getenv(
        "SERVICE_NAME", "presence-service"
    )

    HOST: str = os.getenv("HOST", "0.0.0.0")

    PORT: int = int(os.getenv("PORT", "8000"))

    WS_PING_INTERVAL: int = int(
        os.getenv("WS_PING_INTERVAL", "20")
    )

    WS_PING_TIMEOUT: int = int(
        os.getenv("WS_PING_TIMEOUT", "20")
    )


settings = Settings()