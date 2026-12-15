"""Rotas de Conteúdos educativos. GET público; POST, PUT e DELETE com token."""
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_connection
from app.core.security import obter_usuario_atual
from app.crud.base import CRUDBase
from app.models import ConteudoEducativo, TrilhaAprendizagem, Usuario
from app.schemas.conteudo_educativo import ConteudoCreate, ConteudoResponse

router = APIRouter(prefix="/conteudos-educativos", tags=["Conteúdos educativos"])
crud = CRUDBase(ConteudoEducativo)
NAO_ENCONTRADO = "Conteúdo não encontrado."


@router.get("", response_model=list[ConteudoResponse])
async def listar(
    trilha_id: int | None = None,
    categoria: str | None = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: AsyncSession = Depends(get_db_connection),
):
    consulta = select(ConteudoEducativo).order_by(ConteudoEducativo.id)
    if trilha_id is not None:
        consulta = consulta.where(ConteudoEducativo.trilha_id == trilha_id)
    if categoria:
        consulta = consulta.where(ConteudoEducativo.categoria == categoria)
    resultado = await db.execute(consulta.offset(skip).limit(limit))
    return resultado.scalars().all()


@router.get("/{item_id}", response_model=ConteudoResponse)
async def buscar(item_id: int, db: AsyncSession = Depends(get_db_connection)):
    item = await crud.buscar_por_id(db, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NAO_ENCONTRADO)
    return item


async def _checar_trilha(db: AsyncSession, trilha_id: int):
    if await db.get(TrilhaAprendizagem, trilha_id) is None:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "trilha_id não existe.")


@router.post("", response_model=ConteudoResponse, status_code=201)
async def cadastrar(dados: ConteudoCreate, db: AsyncSession = Depends(get_db_connection),
                    usuario: Usuario = Depends(obter_usuario_atual)):
    await _checar_trilha(db, dados.trilha_id)
    item = ConteudoEducativo(**dados.model_dump(), autor_id=usuario.id)
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item


@router.put("/{item_id}", response_model=ConteudoResponse, dependencies=[Depends(obter_usuario_atual)])
async def editar(item_id: int, dados: ConteudoCreate, db: AsyncSession = Depends(get_db_connection)):
    item = await crud.buscar_por_id(db, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NAO_ENCONTRADO)
    await _checar_trilha(db, dados.trilha_id)
    return await crud.atualizar(db, item, dados)


@router.delete("/{item_id}", status_code=204, dependencies=[Depends(obter_usuario_atual)])
async def excluir(item_id: int, db: AsyncSession = Depends(get_db_connection)):
    item = await crud.buscar_por_id(db, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NAO_ENCONTRADO)
    await crud.excluir(db, item)
    return Response(status_code=204)
