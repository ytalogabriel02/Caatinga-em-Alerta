import uuid
from sqlalchemy import ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


class OcorrenciaFoto(Base):
    __tablename__ = "ocorrencia_fotos"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    ocorrencia_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("ocorrencias.id"))
    url_imagem: Mapped[str]
    ordem: Mapped[int] = mapped_column(default=1)
