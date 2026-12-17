# AGENTS.md

Guia para agentes de IA (e pessoas) que vão mexer neste repositório.

## O projeto

Plataforma web para registrar, mapear e conscientizar sobre queimadas e desmatamento no Alto Oeste Potiguar. Trabalho final de Programação para Internet (IFRN, Campus Pau dos Ferros), com entrega em **17/12/2026**.

- **Backend:** Python 3.14, FastAPI, SQLAlchemy 2 assíncrono, psycopg 3, PostgreSQL, JWT. Gerenciado com `uv`.
- **Frontend:** React 19, Vite, React Router 7, axios. JavaScript (sem TypeScript) e CSS puro. Gerenciado com `npm`.
- **Idioma:** código, commits, comentários, rotas e textos de tela em português.

É um trabalho de aprendizagem: cada integrante precisa saber explicar o próprio código. Prefira soluções simples, no padrão que já existe, e explique o que fez. Não acrescente bibliotecas ou abstrações sem combinar.

### Onde está a verdade

| Assunto | Fonte |
|---|---|
| Rotas, campos e códigos HTTP | `docs/contrato-api.md` (itens `[PROPOSTA]` ainda dependem de decisão) |
| Colunas do banco | `backend/app/models/`; para tabelas sem model, o diagrama em `modelagem-banco-de-dados/` |
| Visual das telas | Imagens em `prototipo/` |
| Divisão de tarefas e prioridades | `Plano do grupo - Caatinga em Alerta.pdf` |

O PDF prevê front em HTML/JS puro com `fetch`; isso foi **substituído por React + Vite**. Desconsidere nele a estrutura de pastas do front e o Live Server.

## Mapa

```
backend/
  app/main.py        cria o app, CORS e registro dos routers
  app/core/          database.py (engine, Base, sessão), security.py (hash, JWT, usuário atual)
  app/models/        tabelas SQLAlchemy, reexportadas no __init__.py
  app/schemas/       Pydantic: XCreate (entrada) e XResponse (saída)
  app/crud/          acesso ao banco; base.py tem o CRUDBase genérico
  app/routers/       uma entidade por arquivo
  scripts/           create_tables.py e seed.py
frontend/src/
  main.jsx, App.jsx  entrada, AuthProvider, BrowserRouter e CSS global
  routes.jsx         todas as rotas
  context/, hooks/   authContexto.js (contexto), AuthContext.jsx (provider) e useAuth()
  services/          chamadas à API; api.js é a instância do axios
  components/        common/, layout/ e ocorrencias/
  pages/<Nome>/      <Nome>.jsx + <Nome>.css
  styles/            variaveis.css (tokens), base.css, componentes.css
```

## Comandos

Backend, dentro de `backend/` (precisa do PostgreSQL rodando e do `.env` criado a partir do `.env.example`):

```powershell
uv sync                                 # instala as dependências
uv run python -m scripts.create_tables  # cria as tabelas que faltam
uv run python -m scripts.seed           # tipos, status e municípios; pode repetir
uv run fastapi dev app/main.py          # http://localhost:8000, Swagger em /docs
```

Frontend, dentro de `frontend/`:

```powershell
npm install
npm run dev      # http://localhost:5173
npm run lint
npm run build
```

Não há testes automatizados. Valide o backend pelo `/docs` e o frontend com `npm run lint`, `npm run build` e no navegador.

## Convenções do backend

- **Camadas:** router → crud → banco. O `crud/` não conhece HTTP; `HTTPException` fica nos routers (e na dependência de autenticação em `security.py`).
- **Cadastro simples:** copie o molde de `routers/municipios.py` com `CRUDBase(Modelo)`. Para regras próprias, crie um módulo em `crud/`, como `crud/usuario.py`.
- **Nova entidade:** model → importar em `models/__init__.py` (sem isso a tabela não é criada) → schemas → crud → router → `include_router` no `main.py` → testar no `/docs`.
- **Tudo assíncrono:** `await` nas operações de banco e sessão via `Depends(get_db_connection)`. Relacionamentos precisam de carregamento antecipado (ex.: `lazy="selectin"`); lazy loading comum quebra em modo async.
- **Autenticação:** GET é público; POST, PUT e DELETE usam `Depends(obter_usuario_atual)`. Exceções: cadastro e login são públicos, e `GET /usuarios/eu` é protegida.
- **Erros:** 401 sem token válido, 403 sem permissão, 404 inexistente, 409 duplicado ou em uso, 422 inválido. Em `IntegrityError`, faça `await db.rollback()` antes de responder.
- **Senhas:** só por `gerar_hash_senha` e `verificar_senha`. Nunca devolva `senha_hash`.
- **Rotas:** kebab-case (`/tipos-ocorrencia`), sem barra final. `/ocorrencias/resumo` deve vir antes de `/ocorrencias/{id}`.
- **Mudança de coluna:** não há migrações, e `create_all` não altera tabelas existentes. Quem já tem o banco precisa ajustar ou recriar a tabela; avise o grupo e não apague dados sem confirmar.

## Convenções do frontend

- Componentes e páginas usam `export default function Nome()`. Serviços usam exports nomeados e devolvem `data`.
- Páginas não chamam axios direto: use uma função de `services/`, que importa `./api`. O token é anexado automaticamente.
- Estado de login só via `useAuth()`: `usuario`, `logado`, `carregando`, `login`, `logout`.
- Rota nova entra em `routes.jsx`; se exigir login, envolva em `<ProtectedRoute>`. O `Layout` já envolve todas.
- Os campos mantêm o `snake_case` da API (`nome_completo`, `tipo_id`).
- O login envia formulário (`username` e `password`), não JSON. Já está em `services/auth.js`.
- Use as variáveis de `styles/variaveis.css` (`--cor-primaria`, `--espaco-md`...), sem cores soltas. Estilo compartilhado vai em `componentes.css`; o da página, no CSS dela.
- O CSS da página precisa ser importado no `.jsx` dela.

## Armadilhas no Windows

- O psycopg assíncrono não funciona com o `ProactorEventLoop`. Scripts usam `asyncio.run(..., loop_factory=asyncio.SelectorEventLoop)`. Para a API, use `fastapi dev`: com reload o uvicorn escolhe o loop compatível; `fastapi run` (sem reload) não.
- `No module named 'greenlet'`: o `.venv` está desatualizado; rode `uv sync`.
- Rode os comandos do backend de dentro de `backend/`, senão `app` não é encontrado.

## Git

- Uma branch por pessoa e tarefa (`feat/maria-login`) e pull request para a `main`. João revisa.
- Commits pequenos, em português, com prefixo: `feat: ...`, `fix: ...`.
- `main.py` e `models/__init__.py` são editados por todos: mude só o necessário.
- Cada pessoa é dona dos seus arquivos; evite alterar os de outra sem combinar. João: base do backend, usuários, ocorrências e mapa. Ytalo: CRUDs de apoio, documentação e as páginas Início e Educação (em React). Maria Victória: demais telas do front.
- Nunca versione `backend/.env`. O `frontend/.env` está versionado e tudo com prefixo `VITE_` vai para o navegador: não coloque segredos nele.

## Estado em 15/12/2026

Esta seção envelhece rápido: confira no código e atualize ao concluir um item.

**Pronto no backend:** cadastro, login, `/usuarios/eu` e CRUD de municípios, tipos e status. Há models só para essas entidades e para `Ocorrencia`.

**Falta no backend:** trilhas, conteúdos e fotos estão no PR 9, ainda sem merge. Na `main`, os demais arquivos em `routers/` estão vazios, inclusive `ocorrencias.py`. A branch `feat/joao-ocorrencias` tem schema e parte do crud de ocorrências, ainda sem router nem merge; parta dela em vez de recomeçar.

**Pronto no frontend:** rotas, autenticação, serviços, `Layout`, `Header`, `Footer`, `Logo`, `ProtectedRoute`, tokens de CSS e as classes `.container` e `.botao` em `componentes.css`.

**Falta no frontend:** todas as páginas são provisórias (só o título). Estão vazios os três `Passo*.jsx` do registro, `Button`, `Card`, `Input`, `Loading` e `components/ocorrencias/`.

**Prioridade:** 1) ocorrências no backend e telas de login, cadastro, listagem, detalhe e registro; 2) página inicial, educação, mapa, fotos e histórico; 3) órgãos, encaminhamentos, notificações e perfil.

**Problemas conhecidos:**

- O CORS em `main.py` só libera a porta 5500. Falta `http://localhost:5173` (Vite); sem isso o navegador bloqueia as chamadas.
- `src/index.css` é sobra do template do Vite e não é mais importado; não volte a usá-lo.
- O id de `conteudos_educativos` é UUID no diagrama e inteiro no contrato e no PR 9 (aberto); usar inteiro.
- Cadastro com `municipio_id` inexistente responde 400, código que não consta no contrato.
- Os municípios do seed foram listados de memória: conferir com o IBGE.
