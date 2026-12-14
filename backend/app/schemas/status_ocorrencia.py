from pydantic import BaseModel, ConfigDict, Field


class StatusOcorrenciaCreate(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    ordem_etapa: int = Field(ge=1, description="Posição na linha do tempo")


class StatusOcorrenciaResponse(StatusOcorrenciaCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
