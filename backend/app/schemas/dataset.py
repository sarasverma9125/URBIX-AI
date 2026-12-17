
from typing import Literal

from pydantic import BaseModel, Field

from backend.app.schemas.project import Project


class ProjectDataset(BaseModel):
    data_mode: Literal["simulated", "live"]
    city: str = Field(min_length=2)
    projects: list[Project]

    @property
    def total_projects(self) -> int:
        return len(self.projects)
