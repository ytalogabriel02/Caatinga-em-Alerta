"""Rotas de Tipos de ocorrência.

GET é público. POST, PUT e DELETE exigem token (sem token: erro 401).
"""
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_connection
from app.core.security import obter_usuario_atual
from app.crud.base import CRUDBase
from app.models import TipoOcorrencia
from app.schemas.tipo_ocorrencia import TipoOcorrenciaCreate, TipoOcorrenciaResponse

router = APIRouter(prefix="/tipos-ocorrencia", tags=["Tipos de ocorrência"])
crud = CRUDBase(TipoOcorrencia)

PROTEGIDA = [Depends(obter_usuario_atual)]
NAO_ENCONTRADO = "Tipo de ocorrência não encontrado(a)."
CONFLITO = "Já existe um registro igual, ou este registro está em uso."


@router.get("", response_model=list[TipoOcorrenciaResponse])
async def listar(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: AsyncSession = Depends(get_db_connection),
):
    return await crud.listar(db, skip, limit)


@router.get("/{item_id}", response_model=TipoOcorrenciaResponse)
async def buscar(item_id: int, db: AsyncSession = Depends(get_db_connection)):
    item = await crud.buscar_por_id(db, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NAO_ENCONTRADO)
    return item


@router.post("", response_model=TipoOcorrenciaResponse, status_code=201, dependencies=PROTEGIDA)
async def cadastrar(dados: TipoOcorrenciaCreate, db: AsyncSession = Depends(get_db_connection)):
    if await crud.existe_com_nome(db, dados.nome):
        raise HTTPException(status.HTTP_409_CONFLICT, CONFLITO)
    try:
        return await crud.criar(db, dados)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, CONFLITO)


@router.put("/{item_id}", response_model=TipoOcorrenciaResponse, dependencies=PROTEGIDA)
async def editar(item_id: int, dados: TipoOcorrenciaCreate, db: AsyncSession = Depends(get_db_connection)):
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
