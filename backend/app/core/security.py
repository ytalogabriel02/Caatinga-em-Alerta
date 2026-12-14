from passlib.context import CryptContext
import hashlib

import os
from dotenv import load_dotenv
from datetime import datetime, timedelta, timezone
import jwt


from fastapi.security import OAuth2PasswordBearer
from fastapi import Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db_connection
from app.models.usuario import Usuario
import uuid


pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def gerar_hash_senha(senha: str) -> str:
    return pwd_context.hash(hashlib.sha256(senha.encode()).hexdigest())

def verificar_senha(senha: str, senha_hash: str) -> bool:
    resultado = hashlib.sha256(senha.encode()).hexdigest()
    return pwd_context.verify(resultado, senha_hash)


load_dotenv()

SECRET_KEY=os.getenv("SECRET_KEY")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES"))
ALGORITHM = "HS256"

def criar_token_acesso(usuario_id: str) -> str:
    expiration = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    payload = {
        "sub": str(usuario_id),
        "exp": expiration
    }

    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/usuarios/login")
erro_credenciais = HTTPException(
    status_code=401,
    detail="Token inválido ou expirado",
    headers={"WWW-Authenticate": "Bearer"}
)

async def obter_usuario_atual(
        token: str = Depends(oauth2_scheme), 
        db: AsyncSession = Depends(get_db_connection),
) -> Usuario: 
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        usuario_id = payload.get("sub")
        usuario = await db.get(Usuario, uuid.UUID(usuario_id))
    except (jwt.InvalidTokenError, ValueError, TypeError):
        raise erro_credenciais

    if usuario is None or usuario.status != "ativo":
        raise erro_credenciais

    return usuario