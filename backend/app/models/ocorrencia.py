from sqlalchemy import ForeignKey, Text, String, Enum, Numeric, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base
from datetime import datetime
import uuid
from decimal import Decimal


class Ocorrencia(Base):
    __tablename__ = "ocorrencias"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    codigo: Mapped[str] = mapped_column(unique=True)
    tipo_id: Mapped[int] = mapped_column(ForeignKey("tipos_ocorrencia.id"))
    status_id: Mapped[int] = mapped_column(ForeignKey("status_ocorrencia.id"))
    municipio_id: Mapped[int] = mapped_column(ForeignKey("municipios.id"))
    titulo: Mapped[str]
    descricao: Mapped[str] = mapped_column(Text)

    usuario_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("usuarios.id"))
    nivel_risco: Mapped[str] = mapped_column(Enum("baixo", "medio", "alto", name="nivel_risco"))
    prioridade: Mapped[str] = mapped_column(Enum("normal", "alta", "urgente", name="prioridade_ocorrencia"), default="normal")
    origem_registro: Mapped[str] = mapped_column(Enum("cidadao", "monitor", "sistema", name="origem_registro"))
    anonima: Mapped[bool] = mapped_column(default=False)

    extensao_estimada: Mapped[Decimal | None] = mapped_column(Numeric(10, 2))
    latitude: Mapped[Decimal] = mapped_column(Numeric(9, 6))
    longitude: Mapped[Decimal] = mapped_column(Numeric(9, 6))

    data_registro: Mapped[datetime] = mapped_column(server_default=func.now())

    tipo: Mapped["TipoOcorrencia"] = relationship(lazy="selectin")
    status: Mapped["StatusOcorrencia"] = relationship(lazy="selectin")
    municipio: Mapped["Municipio"] = relationship(lazy="selectin")
    usuario: Mapped["Usuario | None"] = relationship(lazy="selectin")