from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


class TrilhaAprendizagem(Base):
    __tablename__ = "trilhas_aprendizagem"
    id: Mapped[int] = mapped_column(primary_key=True)
    titulo: Mapped[str]
    ordem_exibicao: Mapped[int]
