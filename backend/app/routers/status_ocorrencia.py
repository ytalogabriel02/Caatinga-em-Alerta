"""Rotas de Status de ocorrência.

GET é público. POST, PUT e DELETE exigem token (sem token: erro 401).
"""
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_connection
from app.core.security import obter_usuario_atual
from app.crud.base import CRUDBase
from app.models import StatusOcorrencia
from app.schemas.status_ocorrencia import StatusOcorrenciaCreate, StatusOcorrenciaResponse

router = APIRouter(prefix="/status-ocorrencia", tags=["Status de ocorrência"])
crud = CRUDBase(StatusOcorrencia)

PROTEGIDA = [Depends(obter_usuario_atual)]
NAO_ENCONTRADO = "Status não encontrado(a)."
CONFLITO = "Já existe um registro igual, ou este registro está em uso."


@router.get("", response_model=list[StatusOcorrenciaResponse])
async def listar(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: AsyncSession = Depends(get_db_connection),
):
    return await crud.listar(db, skip, limit)


@router.get("/{item_id}", response_model=StatusOcorrenciaResponse)
async def buscar(item_id: int, db: AsyncSession = Depends(get_db_connection)):
    item = await crud.buscar_por_id(db, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NAO_ENCONTRADO)
    return item


@router.post("", response_model=StatusOcorrenciaResponse, status_code=201, dependencies=PROTEGIDA)
async def cadastrar(dados: StatusOcorrenciaCreate, db: AsyncSession = Depends(get_db_connection)):
    if await crud.existe_com_nome(db, dados.nome):
        raise HTTPException(status.HTTP_409_CONFLICT, CONFLITO)
    try:
        return await crud.criar(db, dados)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, CONFLITO)


@router.put("/{item_id}", response_model=StatusOcorrenciaResponse, dependencies=PROTEGIDA)
async def editar(item_id: int, dados: StatusOcorrenciaCreate, db: AsyncSession = Depends(get_db_connection)):
    item = await crud.buscar_por_id(db, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NAO_ENCONTRADO)
    if await crud.existe_com_nome(db, dados.nome, ignorar_id=item_id):
        raise HTTPException(status.HTTP_409_CONFLICT, CONFLITO)
    try:
        return await crud.atualizar(db, item, dados)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, CONFLITO)


@router.delete("/{item_id}", status_code=204, dependencies=PROTEGIDA)
async def excluir(item_id: int, db: AsyncSession = Depends(get_db_connection)):
    item = await crud.buscar_por_id(db, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NAO_ENCONTRADO)
    try:
        await crud.excluir(db, item)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, CONFLITO)
    return Response(status_code=204)
