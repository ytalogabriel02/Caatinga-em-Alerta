import uuid
from pydantic import BaseModel, ConfigDict, Field


class ConteudoCreate(BaseModel):
    trilha_id: int
    titulo: str = Field(min_length=2, max_length=200)
    categoria: str = Field(min_length=2, max_length=60)
    corpo: str = ""


class ConteudoResponse(ConteudoCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    autor_id: uuid.UUID | None = None
