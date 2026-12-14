from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_connection
from app.core.security import criar_token_acesso, obter_usuario_atual, verificar_senha
from app.crud.usuario import buscar_por_email, criar_usuario
from app.schemas.usuario import UsuarioCreate, UsuarioResponse, Token
from app.models.usuario import Usuario

from fastapi.security import OAuth2PasswordRequestForm


router = APIRouter(prefix="/usuarios", tags=["Usuários"])

@router.post("", response_model=UsuarioResponse, status_code=201)
async def cadastrar(dados: UsuarioCreate, db: AsyncSession = Depends(get_db_connection)):
    # Checa o e-mail antes, para dar uma mensagem certa ao front.
    if await buscar_por_email(db, dados.email) is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "E-mail já cadastrado")

    try:
        return await criar_usuario(db, dados)
    except IntegrityError:
        # Sobra o municipio_id que não existe (chave estrangeira).
        # O e-mail repetido só chega aqui se dois cadastros forem ao mesmo tempo.
        await db.rollback()
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Município não encontrado")

@router.post("/login", response_model=Token)
async def login(form: OAuth2PasswordRequestForm = Depends(), db: AsyncSession = Depends(get_db_connection)):
    usuario = await buscar_por_email(db, email=form.username)

    if usuario is None or usuario.status != "ativo" or not (verificar_senha(form.password, usuario.senha_hash)):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Email ou senha incorretos")

    token = criar_token_acesso(str(usuario.id))

    return {"access_token": token, "token_type": "bearer"}

@router.get("/eu", response_model=UsuarioResponse)
async def eu(usuario: Usuario = Depends(obter_usuario_atual)):
    return usuario
