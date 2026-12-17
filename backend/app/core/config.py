
from pathlib import Path


# Project root directory
BASE_DIR = Path(__file__).resolve().parents[3]


class Settings:
    PROJECT_NAME: str = "URBIX-AI"

    PROJECT_DESCRIPTION: str = (
        "Urban Infrastructure Intelligence & Coordination Platform"
    )

    VERSION: str = "1.0.0"

    API_PREFIX: str = "/api"

    BACKEND_HOST: str = "127.0.0.1"

    BACKEND_PORT: int = 8000

    FRONTEND_URL: str = "http://localhost:5173"

    DATA_MODE: str = "simulated"

    DATASET_DIR: Path = BASE_DIR / "dataset"

    PROJECTS_FILE: Path = DATASET_DIR / "projects.json"

    ALLOWED_ORIGINS: list[str] = [
        FRONTEND_URL,
        "http://127.0.0.1:5173",
    ]


settings = Settings()
