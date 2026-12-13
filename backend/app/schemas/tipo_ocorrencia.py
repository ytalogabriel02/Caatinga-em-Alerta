from pydantic import BaseModel, ConfigDict, Field


class TipoOcorrenciaCreate(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    descricao: str = Field(min_length=1)


class TipoOcorrenciaResponse(TipoOcorrenciaCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
