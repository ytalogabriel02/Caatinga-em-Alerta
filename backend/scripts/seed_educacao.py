"""Trilhas e conteúdos educativos iniciais.

Rodar (dentro de backend/):  uv run python -m scripts.seed_educacao
Pode rodar várias vezes. Os textos dos impactos vêm do PI (Silva et al., 2025).
As alternativas ao fogo são conteúdo GERAL: confirmar com a professora de Biologia.
"""
import asyncio

from sqlalchemy import select

from app.core.database import get_db_connection
from app.models import ConteudoEducativo, TrilhaAprendizagem

TRILHAS = [
    {"titulo": "Conheça a Caatinga", "ordem_exibicao": 1},
    {"titulo": "Entenda os riscos do fogo", "ordem_exibicao": 2},
    {"titulo": "Alternativas e como agir", "ordem_exibicao": 3},
]

CONTEUDOS = [
    ("Conheça a Caatinga", "O único bioma brasileiro", "bioma",
     "A Caatinga é o único bioma exclusivamente brasileiro e ocupa grande parte do Nordeste, "
     "incluindo o Rio Grande do Norte. É rica em espécies adaptadas ao clima semiárido."),
    ("Entenda os riscos do fogo", "Impactos no ambiente", "impactos",
     "O fogo e o desmatamento causam perda de biodiversidade, empobrecimento e erosão do solo "
     "e emissão de gases do efeito estufa."),
    ("Entenda os riscos do fogo", "Impactos na saúde", "impactos",
     "A fumaça pode agravar problemas respiratórios, principalmente em crianças e idosos."),
    ("Entenda os riscos do fogo", "A vegetação pode se recuperar", "impactos",
     "Segundo estudo com dados do INPE, a vegetação pode se recuperar após grandes incêndios, "
     "desde que não haja novas perturbações."),
    ("Alternativas e como agir", "Alternativas ao uso do fogo", "prevencao",
     "Aceiros, manejo do solo com cobertura vegetal e limpeza sem fogo são alternativas. "
     "(Conteúdo geral, em revisão com a Biologia.)"),
    ("Alternativas e como agir", "Viu fogo? Saiba o que fazer", "prevencao",
     "Mantenha distância, não tente apagar sozinho, ligue para o Corpo de Bombeiros (193) "
     "e registre a ocorrência na plataforma."),
]


async def main():
    async for db in get_db_connection():
        ids = {}
        for t in TRILHAS:
            trilha = await db.scalar(select(TrilhaAprendizagem).where(TrilhaAprendizagem.titulo == t["titulo"]))
            if trilha is None:
                trilha = TrilhaAprendizagem(**t)
                db.add(trilha)
                await db.flush()
            ids[t["titulo"]] = trilha.id
        novos = 0
        for trilha, titulo, categoria, corpo in CONTEUDOS:
            existe = await db.scalar(select(ConteudoEducativo).where(ConteudoEducativo.titulo == titulo))
            if existe is None:
                db.add(ConteudoEducativo(trilha_id=ids[trilha], titulo=titulo, categoria=categoria, corpo=corpo))
                novos += 1
        await db.commit()
        print(f"Trilhas: {len(TRILHAS)} garantidas. Conteúdos: {novos} novo(s).")


if __name__ == "__main__":
    asyncio.run(main(), loop_factory=asyncio.SelectorEventLoop)
