from sqlalchemy import ForeignKey, Text, String, Enum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base
from datetime import datetime
import uuid

class Usuario(Base):
    __tablename__ = "usuarios"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    municipio_id: Mapped[int | None] = mapped_column(ForeignKey("municipios.id"))
    nome_completo: Mapped[str]
    email: Mapped[str] = mapped_column(unique=True)
    tipo_usuario: Mapped[str] = mapped_column(Enum("administrador", "monitor", "cidadao", name="tipo_usuario"), default="cidadao")
    status: Mapped[str] = mapped_column(Enum("ativo", "inativo", "bloqueado", name="status_usuario"), default="ativo")
    senha_hash: Mapped[str]