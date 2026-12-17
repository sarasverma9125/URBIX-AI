from pydantic import BaseModel, Field, ConfigDict


class ScenarioRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "project_id": "WP001",
                "delay_days": 15
            }
        }
    )

    project_id: str = Field(
        min_length=1,
        description="ID of the infrastructure project to simulate."
    )

    delay_days: int = Field(
        ge=0,
        le=365,
        description="Number of days to delay the project."
    )
