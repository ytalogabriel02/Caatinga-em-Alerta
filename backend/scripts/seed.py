"""Dados iniciais: tipos, status e municípios do Alto Oeste Potiguar.

Rodar (dentro de backend/):  uv run python -m scripts.seed
Pode rodar várias vezes: só insere o que ainda não existe.
"""
import asyncio

from sqlalchemy import select

from app.core.database import get_db_connection
from app.models import Municipio, StatusOcorrencia, TipoOcorrencia

TIPOS = [
    {"nome": "Queimada", "descricao": "Fogo em vegetação, pasto ou área rural."},
    {"nome": "Desmatamento", "descricao": "Retirada de vegetação nativa."},
]

STATUS = [
    {"nome": "Recebida", "ordem_etapa": 1},
    {"nome": "Em validação", "ordem_etapa": 2},
    {"nome": "Confirmada", "ordem_etapa": 3},
    {"nome": "Encaminhada", "ordem_etapa": 4},
    {"nome": "Concluída", "ordem_etapa": 5},
]

# ATENÇÃO: lista feita de memória. Conferir com o IBGE antes da entrega.
NOMES_MUNICIPIOS = [
    "Água Nova", "Alexandria", "Almino Afonso", "Antônio Martins",
    "Coronel João Pessoa", "Doutor Severiano", "Encanto", "Francisco Dantas",
    "Frutuoso Gomes", "João Dias", "José da Penha", "Lucrécia", "Luís Gomes",
    "Major Sales", "Marcelino Vieira", "Paraná", "Pau dos Ferros", "Pilões",
    "Portalegre", "Rafael Fernandes", "Riacho da Cruz", "Riacho de Santana",
    "Rodolfo Fernandes", "São Francisco do Oeste", "São Miguel",
    "Serrinha dos Pintos", "Severiano Melo", "Taboleiro Grande",
    "Tenente Ananias", "Umarizal", "Venha-Ver", "Viçosa",
]
MUNICIPIOS = [{"nome": nome, "uf": "RN"} for nome in NOMES_MUNICIPIOS]


async def semear(db, modelo, itens):
    novos = 0
    for dados in itens:
        existe = await db.scalar(select(modelo).where(modelo.nome == dados["nome"]))
        if existe is None:
            db.add(modelo(**dados))
            novos += 1
    await db.commit()
    print(f"{modelo.__name__}: {novos} novo(s), {len(itens) - novos} já existiam.")


async def main():
    async for db in get_db_connection():
        await semear(db, TipoOcorrencia, TIPOS)
        await semear(db, StatusOcorrencia, STATUS)
        await semear(db, Municipio, MUNICIPIOS)


if __name__ == "__main__":
    # SelectorEventLoop: o psycopg assíncrono não funciona com o loop padrão do Windows
    asyncio.run(main(), loop_factory=asyncio.SelectorEventLoop)
