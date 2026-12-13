import asyncio

import app.models
from app.core.database import Base, engine

async def criar_tabelas() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await engine.dispose()
    print("Tabelas criadas com sucesso!")
    
if __name__ == "__main__":
    asyncio.run(criar_tabelas(), loop_factory=asyncio.SelectorEventLoop)