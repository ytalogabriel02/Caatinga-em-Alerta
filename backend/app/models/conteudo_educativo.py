import uuid
from sqlalchemy import ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


class ConteudoEducativo(Base):
    __tablename__ = "conteudos_educativos"
    id: Mapped[int] = mapped_column(primary_key=True)
    trilha_id: Mapped[int] = mapped_column(ForeignKey("trilhas_aprendizagem.id"))
    titulo: Mapped[str]
    categoria: Mapped[str]
    # PROPOSTA: campo "corpo" não está no diagrama, mas a página de educação precisa de texto.
    corpo: Mapped[str] = mapped_column(Text, default="")
    autor_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("usuarios.id"))
