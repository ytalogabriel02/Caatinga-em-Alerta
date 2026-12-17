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
        status_id=status_inicial.id,
        usuario_id=usuario.id,
        origem_registro=origem,
    )
    db.add(ocorrencia)
    await db.commit()
    await db.refresh(ocorrencia)
    return ocorrencia

async def buscar_ocorrencia(db: AsyncSession, ocorrencia_id: uuid.UUID):
    return await db.get(Ocorrencia, ocorrencia_id)

async def atualizar_ocorrencia(db: AsyncSession, dados: OcorrenciaCreate, ocorrencia: Ocorrencia):
    for campo, valor in dados.model_dump().items():
        setattr(ocorrencia, campo, valor)

    await db.commit()
    await db.refresh(ocorrencia)
    return ocorrencia

async def excluir_ocorrencia(db: AsyncSession, ocorrencia: Ocorrencia) -> None:
    await db.delete(ocorrencia)
    await db.commit()

async def listar_ocorrencias(db: AsyncSession, busca: str | None, tipo_id: int | None, status_id: int | None, municipio_id: int | None, pagina: int, limite: int):
    consulta = select(Ocorrencia)

    if busca:
        consulta = consulta.where(Ocorrencia.titulo.ilike(f"%{busca}%"))
    if tipo_id is not None:
        consulta = consulta.where(Ocorrencia.tipo_id == tipo_id)
    if status_id is not None:
        consulta = consulta.where(Ocorrencia.status_id == status_id)
    if municipio_id is not None:
        consulta = consulta.where(Ocorrencia.municipio_id == municipio_id)

    total = await db.scalar(select(func.count()).select_from(consulta.subquery()))

    consulta = consulta.order_by(Ocorrencia.data_registro.desc()).offset((pagina - 1) * limite).limit(limite)
    itens = (await db.scalars(consulta)).all()

    return (itens, total)

# conta as ocorrências que estão numa etapa (ordem_etapa do status)
async def contar_por_etapa(db: AsyncSession, etapa: int) -> int:
    # o join liga a ocorrência à tabela de status, para filtrar pela etapa
    consulta = select(func.count()).select_from(Ocorrencia).join(Ocorrencia.status).where(StatusOcorrencia.ordem_etapa == etapa)
    return await db.scalar(consulta)


# os 4 números dos cards: total, em validação (2), confirmadas (3) e encaminhadas (4)
async def resumo_ocorrencias(db: AsyncSession) -> dict:
    total = await db.scalar(select(func.count()).select_from(Ocorrencia))
    return {
        "total": total,
        "em_validacao": await contar_por_etapa(db, 2),
        "confirmadas": await contar_por_etapa(db, 3),
        "encaminhadas": await contar_por_etapa(db, 4),
    }


