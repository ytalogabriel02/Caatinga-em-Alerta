"""Fotos de uma ocorrência (guardadas como link). GET público; POST e DELETE só o dono."""
import uuid

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_connection
from app.core.security import obter_usuario_atual
from app.models import Ocorrencia, OcorrenciaFoto, Usuario
from app.schemas.ocorrencia_foto import FotoCreate, FotoResponse

router = APIRouter(tags=["Fotos da ocorrência"])


async def _ocorrencia_ou_404(db: AsyncSession, ocorrencia_id: uuid.UUID) -> Ocorrencia:
    ocorrencia = await db.get(Ocorrencia, ocorrencia_id)
    if ocorrencia is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Ocorrência não encontrada.")
    return ocorrencia


def _so_o_dono(ocorrencia: Ocorrencia, usuario: Usuario) -> None:
    if ocorrencia.usuario_id != usuario.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Só quem registrou pode alterar as fotos.")


@router.get("/ocorrencias/{ocorrencia_id}/fotos", response_model=list[FotoResponse])
async def listar_fotos(ocorrencia_id: uuid.UUID, db: AsyncSession = Depends(get_db_connection)):
    await _ocorrencia_ou_404(db, ocorrencia_id)
    consulta = (select(OcorrenciaFoto).where(OcorrenciaFoto.ocorrencia_id == ocorrencia_id)
                .order_by(OcorrenciaFoto.ordem))
    return (await db.execute(consulta)).scalars().all()


@router.post("/ocorrencias/{ocorrencia_id}/fotos", response_model=FotoResponse, status_code=201)
async def adicionar_foto(ocorrencia_id: uuid.UUID, dados: FotoCreate,
                         db: AsyncSession = Depends(get_db_connection),
                         usuario: Usuario = Depends(obter_usuario_atual)):
    _so_o_dono(await _ocorrencia_ou_404(db, ocorrencia_id), usuario)
    foto = OcorrenciaFoto(ocorrencia_id=ocorrencia_id, **dados.model_dump())
    db.add(foto)
    await db.commit()
    await db.refresh(foto)
    return foto


@router.delete("/fotos/{foto_id}", status_code=204)
async def excluir_foto(foto_id: uuid.UUID, db: AsyncSession = Depends(get_db_connection),
                       usuario: Usuario = Depends(obter_usuario_atual)):
    foto = await db.get(OcorrenciaFoto, foto_id)
    if foto is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Foto não encontrada.")
    _so_o_dono(await _ocorrencia_ou_404(db, foto.ocorrencia_id), usuario)
    await db.delete(foto)
    await db.commit()
    return Response(status_code=204)
