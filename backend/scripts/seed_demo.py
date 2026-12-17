"""Dados de DEMONSTRAÇÃO (fictícios) para a apresentação.

Rodar (dentro de backend/), depois de seed.py e seed_educacao.py:
    uv run python -m scripts.seed_demo
Pode rodar várias vezes: não duplica. Todos os títulos começam com [DEMONSTRAÇÃO].
Usuário demo: demo@caatinga.local / senha: demo12345  (só para teste local).
"""
import asyncio
from decimal import Decimal

from sqlalchemy import select

from app.core.database import get_db_connection
from app.core.security import gerar_hash_senha
from app.models import Municipio, Ocorrencia, StatusOcorrencia, TipoOcorrencia, Usuario

EMAIL = "demo@caatinga.local"
SENHA = "demo12345"

# (código, tipo, status, município, título, descrição, risco, prioridade, lat, lon)
OCORRENCIAS = [
    ("CA-2026-000001", "Queimada", "Recebida", "Pau dos Ferros",
     "[DEMONSTRAÇÃO] Fogo em pasto na zona rural",
     "Registro fictício, criado só para demonstrar o sistema. Fumaça visível em área de pasto.",
     "alto", "alta", "-6.109000", "-38.204000"),
    ("CA-2026-000002", "Desmatamento", "Em validação", "Marcelino Vieira",
     "[DEMONSTRAÇÃO] Retirada de vegetação nativa",
     "Registro fictício, criado só para demonstrar o sistema. Área de caatinga com árvores cortadas.",
     "medio", "normal", "-6.117000", "-38.164000"),
    ("CA-2026-000003", "Queimada", "Confirmada", "São Miguel",
     "[DEMONSTRAÇÃO] Queimada próxima a estrada",
     "Registro fictício, criado só para demonstrar o sistema. Foco de fogo às margens da estrada.",
     "alto", "urgente", "-6.205000", "-38.495000"),
    ("CA-2026-000004", "Desmatamento", "Encaminhada", "Alexandria",
     "[DEMONSTRAÇÃO] Limpeza de área sem autorização",
     "Registro fictício, criado só para demonstrar o sistema.",
     "baixo", "normal", "-6.412000", "-38.014000"),
]


async def main():
    async for db in get_db_connection():
        usuario = await db.scalar(select(Usuario).where(Usuario.email == EMAIL))
        if usuario is None:
            usuario = Usuario(nome_completo="Usuário Demonstração", email=EMAIL,
                              senha_hash=gerar_hash_senha(SENHA))
            db.add(usuario)
            await db.flush()
        novos = 0
        for cod, tipo, status, mun, titulo, desc, risco, prio, lat, lon in OCORRENCIAS:
            if await db.scalar(select(Ocorrencia).where(Ocorrencia.codigo == cod)):
                continue
            t = await db.scalar(select(TipoOcorrencia).where(TipoOcorrencia.nome == tipo))
            s = await db.scalar(select(StatusOcorrencia).where(StatusOcorrencia.nome == status))
            m = await db.scalar(select(Municipio).where(Municipio.nome == mun))
            if not (t and s and m):
                print(f"Pulei {cod}: rode antes seed.py (faltou tipo, status ou município).")
                continue
            db.add(Ocorrencia(codigo=cod, tipo_id=t.id, status_id=s.id, municipio_id=m.id,
                              titulo=titulo, descricao=desc, usuario_id=usuario.id,
                              nivel_risco=risco, prioridade=prio, origem_registro="cidadao",
                              latitude=Decimal(lat), longitude=Decimal(lon)))
            novos += 1
        await db.commit()
        print(f"Demo: usuário {EMAIL} garantido. {novos} ocorrência(s) nova(s).")


if __name__ == "__main__":
    asyncio.run(main(), loop_factory=asyncio.SelectorEventLoop)
