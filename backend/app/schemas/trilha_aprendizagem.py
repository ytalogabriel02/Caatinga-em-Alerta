from pydantic import BaseModel, ConfigDict, Field


class TrilhaCreate(BaseModel):
    titulo: str = Field(min_length=2, max_length=150)
    ordem_exibicao: int = Field(ge=1)


class TrilhaResponse(TrilhaCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
