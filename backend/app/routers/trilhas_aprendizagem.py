"""Rotas de Trilhas de aprendizagem. GET público; POST, PUT e DELETE com token."""
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_connection
from app.core.security import obter_usuario_atual
from app.crud.base import CRUDBase
from app.models import TrilhaAprendizagem
from app.schemas.trilha_aprendizagem import TrilhaCreate, TrilhaResponse

router = APIRouter(prefix="/trilhas-aprendizagem", tags=["Trilhas de aprendizagem"])
crud = CRUDBase(TrilhaAprendizagem)
PROTEGIDA = [Depends(obter_usuario_atual)]
NAO_ENCONTRADO = "Trilha não encontrada."
CONFLITO = "Esta trilha está em uso por algum conteúdo."


@router.get("", response_model=list[TrilhaResponse])
async def listar(skip: int = Query(0, ge=0), limit: int = Query(100, ge=1, le=500),
                 db: AsyncSession = Depends(get_db_connection)):
    return await crud.listar(db, skip, limit)


@router.get("/{item_id}", response_model=TrilhaResponse)
async def buscar(item_id: int, db: AsyncSession = Depends(get_db_connection)):
    item = await crud.buscar_por_id(db, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NAO_ENCONTRADO)
    return item


@router.post("", response_model=TrilhaResponse, status_code=201, dependencies=PROTEGIDA)
async def cadastrar(dados: TrilhaCreate, db: AsyncSession = Depends(get_db_connection)):
    return await crud.criar(db, dados)


@router.put("/{item_id}", response_model=TrilhaResponse, dependencies=PROTEGIDA)
async def editar(item_id: int, dados: TrilhaCreate, db: AsyncSession = Depends(get_db_connection)):
    item = await crud.buscar_por_id(db, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NAO_ENCONTRADO)
    return await crud.atualizar(db, item, dados)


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
