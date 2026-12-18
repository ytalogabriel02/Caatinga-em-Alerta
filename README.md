# Caatinga em Alerta

> Plataforma web para mapear e conscientizar sobre queimadas e desmatamento no Alto Oeste Potiguar.

**Trabalho Final de Programação para Internet**
IFRN · Campus Pau dos Ferros · Professor: Jeferson Queiroga

## Integrantes

- João Felipe Martins Teodoro
- Maria Victória de Melo Dantas
- Ytalo Gabriel da Costa

## Trilha escolhida

**Outro: tema próprio.** O sistema é uma evolução do nosso Projeto Integrador (Prática Profissional), também chamado *Caatinga em Alerta*.

## O problema real que o sistema resolve

A Caatinga é o único bioma exclusivamente brasileiro e sofre forte pressão humana, principalmente por queimadas e desmatamento. O Alto Oeste Potiguar, onde fica Pau dos Ferros, está nesse contexto: os focos de incêndio no Rio Grande do Norte se concentram no Oeste Potiguar, sobretudo de agosto a janeiro, e a maior parte das queimadas tem origem humana. Em 2023, o MapBiomas Alerta registrou 9.135 hectares de vegetação nativa desmatados no estado, 161% a mais que em 2022.

Existem dados públicos de monitoramento por satélite (INPE, MapBiomas), mas eles são difíceis de interpretar para quem não é da área. Também não identificamos um canal local e simples em que qualquer cidadão possa **registrar e ver ocorrências** de queimadas e desmatamento na sua região.

**Quem sofre:** moradores e produtores rurais, estudantes e professores da região e entidades interessadas na preservação ambiental.

**Nossa solução:** uma plataforma web com mapa de ocorrências, denúncia colaborativa com localização e foto, e conteúdos educativos sobre a Caatinga, os riscos do uso do fogo e alternativas de manejo sustentável.

## Tecnologias

| Parte | O que usamos |
|---|---|
| Backend | Python 3.14, FastAPI, SQLAlchemy 2 (assíncrono), Pydantic, PostgreSQL 17, JWT, bcrypt. Gerenciado com `uv` |
| Frontend | React 19, Vite, React Router, axios e Leaflet (mapas). JavaScript e CSS puro |
| Protótipo | Figma Make |

## Funcionalidades

| Funcionalidade | Situação |
|---|---|
| Cadastro, login (JWT) e usuário logado | [x] |
| Listas de apoio: municípios, tipos de ocorrência e status | [x] |
| Trilhas de aprendizagem e conteúdos educativos | [x] |
| Página inicial e página de educação | [x] |
| Registro de ocorrência em 3 passos, com localização no mapa | [x] |
| Fotos da ocorrência (por link da imagem) | [x] |
| Listagem com busca e filtros, e detalhe da ocorrência | [x] |
| Mapa de ocorrências, com focos de queimada (INPE) e desmatamento (PRODES) | [x] |
| Perfil do usuário (somente consulta) | [x] |
| Layout responsivo (celular, tablet e computador) | [x] |
| Edição do perfil | [ ] |
| Histórico e mudança de status da ocorrência | [ ] |
| Órgãos responsáveis e encaminhamentos | [ ] |
| Notificações | [ ] |

## Site publicado

| Parte | Onde está |
|---|---|
| Frontend (Vercel) | https://caatinga-em-alerta.vercel.app |
| API (Render) | https://caatingaemalerta.onrender.com (documentação em `/docs`) |

## Como rodar o projeto

Você precisa de Git, [uv](https://docs.astral.sh/uv/), PostgreSQL 17 e Node.js (versão LTS). O passo a passo completo do backend, com os problemas mais comuns, está em [`backend/README.md`](./backend/README.md).

**1. Backend** (dentro da pasta `backend/`):

```powershell
uv sync
# criar o banco caatinga_em_alerta e o arquivo .env (copie de .env.example)
uv run python -m scripts.create_tables
uv run python -m scripts.seed
uv run python -m scripts.seed_educacao
uv run fastapi dev app/main.py
```

A API fica em `http://localhost:8000` e a documentação interativa em `http://localhost:8000/docs`.

**2. Frontend** (dentro da pasta `frontend/`, em outro terminal):

```powershell
npm install
npm run dev
```

O site abre em `http://localhost:5173`. O endereço da API fica em `frontend/.env` (`VITE_API_URL`).

## Estrutura do repositório

```
backend/                      API em FastAPI (models, schemas, crud, routers, scripts)
frontend/                     Site em React + Vite
docs/contrato-api.md          Contrato entre frontend e backend
docs/checklist-testes.md      Checklist de testes feito no /docs e nas telas
docs/roteiro-apresentacao.md  Roteiro da apresentação
modelagem-banco-de-dados/     Diagrama do banco
prototipo/                    Telas do protótipo
```

## Banco de dados

![Diagrama do banco de dados](./modelagem-banco-de-dados/modelo-banco-atualizado.png)

Pontos importantes da modelagem: `ocorrencias.usuario_id` aceita vazio (denúncia anônima), o e-mail do usuário é único, `preferencias_notificacao` é 1:1 com o usuário e os campos de risco, prioridade, origem e tipo de usuário são enums.

## Como utilizamos a IA

**Protótipo.** Utilizamos a IA Figma Make, que é uma ferramenta bem flexível quanto ao manuseio do usuário no próprio protótipo. O nosso grupo a escolheu não só por causa dessa liberdade, mas também por já termos usado a ferramenta de edição Figma anteriormente.

**O prompt:** Faça um protótipo de como seria um site de acordo com as informações presente nesse arquivo em que descrevemos a introdução e os objetivos do que terão no nosso website. Queremos um design bonito e sofisticado, queremos algo profissional, minimalista, que tenha uma tabela de cores que combinem entre si e que tenham a ver com o tema. Capriche nesse protótipo pois queremos algo bem bonito.

**Resultado final:**
Não conseguimos acessar as versões antigas do nosso protótipo, por isso, a seguir mostramos a versão final do nosso projeto.

![Página inicial](./prototipo/pagina-inicial.png)
![Página de listagem de ocorrências](./prototipo/pagina-listagem-ocorrencias.png)
![Página de login](./prototipo/pagina-login.png)
![Página de detalhes da ocorrência](./prototipo/pagina-detalhe-ocorrencia.png)
![Página de cadastro de denúncia](./prototipo/pagina-cadastro-ocorrencia.png)

**Código e documentação.** Também usamos o Claude (Anthropic) como assistente para explicar conceitos, sugerir código-base, escrever documentação e roteiros. Todo o código foi lido, testado e é explicado por quem o entregou. A organização de pastas, as regras do projeto e as decisões de modelagem foram combinadas pelo grupo.

## Divisão do trabalho

| Integrante | Responsabilidades |
|---|---|
| João Felipe | Base do backend, usuários e login, segurança (JWT), ocorrências e mapa |
| Maria Victória | Estrutura do frontend, cadastro, login, listagem, detalhe e registro de ocorrência, perfil, cabeçalho e rodapé, visual do mapa |
| Ytalo Gabriel | Contrato da API, seed, cadastros de apoio (municípios, tipos, status), educação (trilhas e conteúdos), fotos, páginas Início e Educação, diagrama do banco, testes e documentação |

## Fontes

- SILVA et al. (2025), com dados do INPE.
- MapBiomas Alerta (2024).
