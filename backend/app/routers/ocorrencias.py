from fastapi import  APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession 
from sqlalchemy.exc import IntegrityError
import uuid
from fastapi import Query                         
from app.schemas.ocorrencia import OcorrenciaLista, OcorrenciaResumo
from app.core.database import get_db_connection
from app.core.security import obter_usuario_atual
from app.models.usuario import Usuario
from app.schemas.ocorrencia import OcorrenciaCreate, OcorrenciaDetalhe
from app.crud.ocorrencia import criar_ocorrencia, buscar_ocorrencia, atualizar_ocorrencia, excluir_ocorrencia, listar_ocorrencias, resumo_ocorrencias

router = APIRouter(prefix="/ocorrencias", tags=["Ocorrências"])

NAO_ENCONTRADA = "Ocorrência não encontrada"
SEM_PERMISSAO = "Só quem registrou a ocorrência pode alterá-la"

# precisa ficar ANTES do /{ocorrencia_id}, senão "resumo" é lido como id
@router.get("/resumo", response_model=OcorrenciaResumo)
async def resumo(db: AsyncSession = Depends(get_db_connection)):
    return await resumo_ocorrencias(db)

@router.get("/{ocorrencia_id}", response_model=OcorrenciaDetalhe)
async def buscar(ocorrencia_id: uuid.UUID, db: AsyncSession = Depends(get_db_connection)):
    resultado = await buscar_ocorrencia(db, ocorrencia_id)
    if resultado is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NAO_ENCONTRADA)
    return resultado

@router.post("", response_model=OcorrenciaDetalhe, status_code=201)
async def cadastrar(dados: OcorrenciaCreate, db: AsyncSession = Depends(get_db_connection), usuario: Usuario = Depends(obter_usuario_atual)):
    try:
        return await criar_ocorrencia(db, dados, usuario)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Tipo ou munícipio não encontrado")

@router.put("/{ocorrencia_id}", response_model=OcorrenciaDetalhe)
async def editar(ocorrencia_id: uuid.UUID, dados: OcorrenciaCreate, db: AsyncSession = Depends(get_db_connection), usuario: Usuario = Depends(obter_usuario_atual)):
    ocorrencia = await buscar_ocorrencia(db, ocorrencia_id)
    if ocorrencia is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NAO_ENCONTRADA)
    if ocorrencia.usuario_id != usuario.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, SEM_PERMISSAO)
    try:
        return await atualizar_ocorrencia(db, dados, ocorrencia)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "TIpo ou municipio não encontrado")

@router.delete("/{ocorrencia_id}", status_code=204)
async def excluir(ocorrencia_id: uuid.UUID, db: AsyncSession = Depends(get_db_connection), usuario: Usuario = Depends(obter_usuario_atual)):
    ocorrencia = await buscar_ocorrencia(db, ocorrencia_id)
    if ocorrencia is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NAO_ENCONTRADA)
    if ocorrencia.usuario_id != usuario.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, SEM_PERMISSAO)
    return await excluir_ocorrencia(db, ocorrencia)

@router.get("", response_model=OcorrenciaLista)
async def listar(
    db: AsyncSession = Depends(get_db_connection), 
    busca: str | None = None, 
    tipo_id: int | None = None, 
    status_id: int | None = None, 
    municipio_id: int | None = None, 
    pagina: int = Query(1, ge=1),
    limite: int = Query(12, ge=1, le=100)
):
    itens, total = await listar_ocorrencias(db, busca, tipo_id, status_id, municipio_id, pagina, limite)
    return {"itens": itens, "total": total, "pagina": pagina, "limite": limite}