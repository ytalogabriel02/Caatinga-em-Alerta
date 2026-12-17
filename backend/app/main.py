from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import usuarios, municipios, tipos_ocorrencia, status_ocorrencia, ocorrencias

app = FastAPI(title="Caatinga em Alerta")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500", "http://127.0.0.1:5173", "http://localhost:5173", "https://caatinga-em-alerta.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(usuarios.router)
app.include_router(municipios.router)
app.include_router(tipos_ocorrencia.router)
app.include_router(status_ocorrencia.router)
from app.routers import trilhas_aprendizagem, conteudos_educativos, ocorrencia_fotos
app.include_router(trilhas_aprendizagem.router)
app.include_router(conteudos_educativos.router)
app.include_router(ocorrencia_fotos.router)
app.include_router(ocorrencias.router)