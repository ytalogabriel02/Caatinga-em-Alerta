"""CRUD genérico: as 5 operações que todo cadastro simples repete.

Este arquivo não conhece HTTP. Só conversa com o banco.
Cada entidade usa assim:  crud = CRUDBase(Municipio)
"""
from typing import Generic, TypeVar

from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

Modelo = TypeVar("Modelo")


class CRUDBase(Generic[Modelo]):
    def __init__(self, modelo: type[Modelo]):
        self.modelo = modelo

    async def listar(self, db: AsyncSession, skip: int = 0, limit: int = 100):
        consulta = select(self.modelo).order_by(self.modelo.id).offset(skip).limit(limit)
        resultado = await db.execute(consulta)
        return resultado.scalars().all()

    async def buscar_por_id(self, db: AsyncSession, item_id):
        return await db.get(self.modelo, item_id)

    async def criar(self, db: AsyncSession, dados: BaseModel):
        item = self.modelo(**dados.model_dump())
        db.add(item)
        await db.commit()
        await db.refresh(item)
        return item

    async def atualizar(self, db: AsyncSession, item, dados: BaseModel):
        for campo, valor in dados.model_dump().items():
            setattr(item, campo, valor)
        await db.commit()
        await db.refresh(item)
        return item

    async def excluir(self, db: AsyncSession, item) -> None:
        await db.delete(item)
        await db.commit()
