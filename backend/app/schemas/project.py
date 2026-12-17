from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, field_validator, ConfigDict


class ProjectBase(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    department: str = Field(min_length=2, max_length=100)
    type: str = Field(min_length=2, max_length=100)

    location: tuple[float, float]
    radius: float = Field(gt=0)

    start_date: date
    end_date: date

    priority: Literal["low", "medium", "high"]
    status: Literal["planned", "active", "completed"]

    @field_validator("location")
    @classmethod
    def validate_location(cls, value):
        latitude, longitude = value

        if not -90 <= latitude <= 90:
            raise ValueError("Latitude must be between -90 and 90.")

        if not -180 <= longitude <= 180:
            raise ValueError("Longitude must be between -180 and 180.")

        return value

    @field_validator("end_date")
    @classmethod
    def validate_dates(cls, end_date, info):
        start_date = info.data.get("start_date")

        if start_date and end_date < start_date:
            raise ValueError("End date cannot be before start date.")

        return end_date


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(ProjectBase):
    pass


class Project(ProjectBase):
    id: str = Field(min_length=1)

    model_config = ConfigDict(from_attributes=True)
