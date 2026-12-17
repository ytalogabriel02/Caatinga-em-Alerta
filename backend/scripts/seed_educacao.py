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
    # ---------------- Trilha 1: Conheça a Caatinga (categoria: bioma)
    ("Conheça a Caatinga", "O único bioma brasileiro", "bioma",
     "A Caatinga existe só no Brasil. Ocupa cerca de 844 mil km², perto de 11% do território do país, "
     "e cobre grande parte do Nordeste, incluindo o Rio Grande do Norte. O nome vem do tupi e significa "
     "\"mata branca\". Fontes: MMA/IBGE; Toda Matéria."),
    ("Conheça a Caatinga", "Uma biodiversidade que só existe aqui", "bioma",
     "A Caatinga não tem só cactos: há árvores, arbustos, ervas e trepadeiras. Segundo o Jardim Botânico "
     "do Rio de Janeiro, cerca de 6,3 mil espécies de plantas e fungos já foram catalogadas no bioma, e "
     "2,7 mil delas só existem na Caatinga. A ararinha-azul é um dos símbolos dessa riqueza. "
     "Fontes: Agência Senado (2024); National Geographic Brasil."),
    ("Conheça a Caatinga", "Um semiárido cheio de gente", "bioma",
     "O Semiárido brasileiro, onde a Caatinga predomina, tem cerca de 28 milhões de habitantes e é um "
     "dos semiáridos mais povoados do mundo. Cuidar da Caatinga é cuidar da água, do solo e do sustento "
     "de quem vive nela. Fonte: Instituto Nacional do Semiárido (INSA)."),
    # ---------------- Trilha 2: Entenda os riscos do fogo (categoria: impactos)
    ("Entenda os riscos do fogo", "Impactos no ambiente", "impactos",
     "O fogo e o desmatamento causam perda de biodiversidade, empobrecimento e erosão do solo "
     "e emissão de gases do efeito estufa."),
    ("Entenda os riscos do fogo", "Impactos na saúde", "impactos",
     "A fumaça pode agravar problemas respiratórios, principalmente em crianças e idosos."),
    ("Entenda os riscos do fogo", "Do fogo à desertificação", "impactos",
     "A Embrapa aponta como causas humanas da degradação da Caatinga o desmatamento, as queimadas, o excesso "
     "de animais na pastagem e o manejo inadequado do solo. Quando a degradação é extrema, o solo perde a "
     "capacidade de produzir: é a desertificação. Estimativas indicam que mais de 40% da vegetação nativa "
     "do bioma já foi perdida. Fontes: Embrapa Semiárido; National Geographic Brasil."),
    ("Entenda os riscos do fogo", "A vegetação pode se recuperar", "impactos",
     "Segundo estudo com dados do INPE, a vegetação pode se recuperar após grandes incêndios, "
     "desde que não haja novas perturbações."),
    # ---------------- Trilha 3: Alternativas e como agir (categoria: prevencao)
    ("Alternativas e como agir", "Alternativas ao uso do fogo", "prevencao",
     "Aceiros, manejo do solo com cobertura vegetal e limpeza sem fogo são alternativas. "
     "(Conteúdo geral, em revisão com a Biologia.)"),
    ("Alternativas e como agir", "O que diz a lei sobre o fogo", "prevencao",
     "A Lei 14.944/2024 criou a Política Nacional de Manejo Integrado do Fogo. A queimada controlada para "
     "fins agropecuários só é permitida em áreas específicas e com autorização. A lei busca substituir "
     "gradualmente as queimadas por técnicas alternativas. Fonte: Agência Câmara (02/08/2024); Planalto."),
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
        atualizados = 0
        for trilha, titulo, categoria, corpo in CONTEUDOS:
            existe = await db.scalar(select(ConteudoEducativo).where(ConteudoEducativo.titulo == titulo))
            if existe is None:
                db.add(ConteudoEducativo(trilha_id=ids[trilha], titulo=titulo, categoria=categoria, corpo=corpo))
                novos += 1
            elif existe.corpo != corpo:
                existe.corpo = corpo
                atualizados += 1
        await db.commit()
        print(f"Trilhas: {len(TRILHAS)} garantidas. Conteúdos: {novos} novo(s), {atualizados} atualizado(s).")


if __name__ == "__main__":
    asyncio.run(main(), loop_factory=asyncio.SelectorEventLoop)
