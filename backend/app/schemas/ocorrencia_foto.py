import uuid
from pydantic import BaseModel, ConfigDict, Field


class FotoCreate(BaseModel):
    url_imagem: str = Field(min_length=5, max_length=500)
    ordem: int = Field(default=1, ge=1)


class FotoResponse(FotoCreate):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    ocorrencia_id: uuid.UUID
