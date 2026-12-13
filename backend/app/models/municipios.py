from sqlalchemy import ForeignKey, Text, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base
from datetime import datetime

class Municipio(Base):
    __tablename__ = "municipios"
    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str]
    uf: Mapped[str] = mapped_column(String(2))