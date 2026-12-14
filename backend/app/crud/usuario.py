from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.usuario import Usuario
from app.schemas.usuario import UsuarioCreate
from app.core.security import gerar_hash_senha

async def buscar_por_email(db: AsyncSession, email: str):
    consulta = select(Usuario).where(Usuario.email == email)
    resultado = await db.execute(consulta)
    return resultado.scalar_one_or_none()

async def criar_usuario(db: AsyncSession, dados: UsuarioCreate):
    usuario = Usuario(
        nome_completo=dados.nome_completo, 
        email=dados.email,
        municipio_id=dados.municipio_id,
        senha_hash=gerar_hash_senha(dados.senha),
    )
    db.add(usuario)
    await db.commit()
    await db.refresh(usuario)
    return usuario