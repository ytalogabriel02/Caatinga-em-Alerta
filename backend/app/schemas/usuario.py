from pydantic import BaseModel, ConfigDict, Field, EmailStr
import uuid

class UsuarioCreate(BaseModel):
    nome_completo: str = Field(min_length=3, max_length=100)
    email: EmailStr
    senha: str = Field(min_length=6)
    municipio_id: int | None = None

class UsuarioResponse(BaseModel):
    id: uuid.UUID
    nome_completo: str
    email: str
    tipo_usuario: str
    municipio_id: int | None = None
    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str