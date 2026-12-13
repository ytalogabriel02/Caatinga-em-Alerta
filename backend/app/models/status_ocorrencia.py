from sqlalchemy import ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base
from datetime import datetime

class StatusOcorrencia(Base):
    __tablename__ = "status_ocorrencia"
    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str]
    ordem_etapa: Mapped[int]