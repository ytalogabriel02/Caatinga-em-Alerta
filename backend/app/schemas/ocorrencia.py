from pydantic import BaseModel, ConfigDict, Field
from typing import Literal
from decimal import Decimal
import uuid
from datetime import datetime

class OcorrenciaCreate(BaseModel):
    titulo: str = Field(min_length=3, max_length=120)
    descricao: str = Field(min_length=10)
    tipo_id: int
    municipio_id: int
    latitude: Decimal = Field(ge=-90, le=90)
    longitude: Decimal = Field(ge=-180, le=180)
    extensao_estimada: Decimal | None = Field(default=None, gt=0)
    nivel_risco: Literal["baixo", "medio", "alto"]
    anonima: bool = False

class TipoResumo(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int 
    nome: str

class StatusResumo(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int 
    nome: str

class MunicipioResumo(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int 
    nome: str

class OcorrenciaResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    codigo: str
    titulo: str
    tipo: TipoResumo
    status: StatusResumo
    municipio: MunicipioResumo
    nivel_risco: Literal["baixo", "medio", "alto"]
    latitude: float
    longitude: float
    data_registro: datetime

class OcorrenciaDetalhe(OcorrenciaResponse):
    descricao: str
    extensao_estimada: float | None = Field(default=None, gt=0)
    prioridade: Literal["normal", "alta", "urgente"]
    origem_registro: Literal["cidadao", "monitor", "sistema"]
    anonima: bool = False

class OcorrenciaLista(BaseModel):
    itens: list[OcorrenciaResponse]
    total: int
    pagina: int
    limite: int


class OcorrenciaResumo(BaseModel):
    total: int
    em_validacao: int
    confirmadas: int
    encaminhadas: int