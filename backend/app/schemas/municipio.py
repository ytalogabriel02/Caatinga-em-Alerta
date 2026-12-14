from pydantic import BaseModel, ConfigDict, Field


class MunicipioCreate(BaseModel):
    """O que a API recebe ao cadastrar ou editar um município."""
    nome: str = Field(min_length=2, max_length=100)
    uf: str = Field(default="RN", min_length=2, max_length=2)


class MunicipioResponse(MunicipioCreate):
    """O que a API devolve: os mesmos campos mais o id."""
    model_config = ConfigDict(from_attributes=True)
    id: int
