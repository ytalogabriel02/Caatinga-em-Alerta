from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime
import uuid
from app.models.ocorrencia import Ocorrencia
from app.models.status_ocorrencia import StatusOcorrencia
from app.models.usuario import Usuario
from app.schemas.ocorrencia import OcorrenciaCreate

async def gerar_codigo(db: AsyncSession) -> str:
    ano = datetime.now().year
    prefixo = f"CA-{ano}-"

    maior = await db.scalar(
        select(func.max(Ocorrencia.codigo)).where(Ocorrencia.codigo.like(f"{prefixo}%"))
    )

    if maior is None:
        numero = 1
    else:
        numero = int(maior[-4:]) + 1

    return f"{prefixo}{numero:04d}"

async def criar_ocorrencia(db: AsyncSession, dados: OcorrenciaCreate, usuario: Usuario):
    status_inicial = await db.scalar(select(StatusOcorrencia).where(StatusOcorrencia.ordem_etapa == 1))
    if usuario.tipo_usuario == "monitor":
        origem = "monitor"
    else:
        origem = "cidadao"

    ocorrencia = Ocorrencia (
        **dados.model_dump(),
        codigo=await gerar_codigo(db),
        status_id=status_inicial.nome,
        usuario_id=usuario.id,
        origem_registro=origem,
    )
    db.add(ocorrencia)
    await db.commit()
    await db.refresh(ocorrencia)
    return ocorrencia