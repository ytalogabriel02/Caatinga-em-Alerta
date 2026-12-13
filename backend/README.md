# Caatinga em Alerta - Backend

API em FastAPI do sistema Caatinga em Alerta, com banco PostgreSQL, SQLAlchemy 2.0 assíncrono, senha com hash (bcrypt) e login com token JWT.

## O que instalar antes de rodar

| Ferramenta | Para que serve | Como instalar (Windows) |
|---|---|---|
| Git | Clonar o repositório | `winget install --id=Git.Git -e` |
| uv | Gerencia o Python, o ambiente virtual e as dependências | `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 \| iex"` |
| PostgreSQL 17 | Banco de dados | `winget install --id=PostgreSQL.PostgreSQL.17 -e` |
| VS Code (opcional) | Editor de código | `winget install --id=Microsoft.VisualStudioCode -e` |

Observações:

- Depois de instalar o `uv`, feche e abra o PowerShell novamente. Confirme com `uv --version`.
- Na instalação do PostgreSQL, anote a senha definida para o usuário `postgres`. Ela vai para o arquivo `.env`.
- Não é preciso instalar o Python manualmente. O `uv` baixa a versão indicada no arquivo `.python-version`.
- Em Mac ou Linux, os mesmos programas podem ser instalados com o gerenciador de pacotes do sistema (por exemplo `brew install uv postgresql@17`).

## Como rodar o projeto

Todos os comandos abaixo são executados dentro da pasta `backend/`.

### 1. Clonar o repositório

```powershell
git clone <url-do-repositorio>
cd Caatinga-em-Alerta\backend
```

### 2. Instalar as dependências

```powershell
uv sync
```

Esse comando cria a pasta `.venv` e instala tudo o que está no `pyproject.toml`:

- `fastapi[standard]`: framework da API (já inclui o uvicorn)
- `sqlalchemy[asyncio]`: ORM assíncrono
- `psycopg[binary]`: driver do PostgreSQL
- `passlib[bcrypt]`: hash de senha (a senha passa por SHA-256 antes do bcrypt)
- `pyjwt`: geração e validação do token JWT
- `python-dotenv`: leitura do arquivo `.env`

### 3. Criar o banco de dados

Pelo terminal:

```powershell
psql -U postgres -c "CREATE DATABASE caatinga_em_alerta;"
```

Se o `psql` não for reconhecido, use o caminho completo (ajuste a versão se necessário):

```powershell
& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -c "CREATE DATABASE caatinga_em_alerta;"
```

Também é possível criar pelo pgAdmin: botão direito em **Databases**, **Create**, **Database**.

### 4. Configurar o arquivo `.env`

Crie o arquivo `.env` na raiz de `backend/` (ao lado do `pyproject.toml`):

```
DB_USER=postgres
DB_PASSWORD=sua_senha
DB_HOST=localhost
DB_PORT=5432
DB_NAME=caatinga_em_alerta
SECRET_KEY=cole_aqui_a_chave_gerada
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

Para gerar uma `SECRET_KEY`:

```powershell
uv run python -c "import secrets; print(secrets.token_hex(32))"
```

O `.env` contém senhas e não deve ser enviado ao GitHub. Ele já está no `.gitignore`.

### 5. Criar as tabelas

```powershell
uv run python -m scripts.create_tables
```

O comando pode ser executado mais de uma vez. Ele só cria as tabelas que ainda não existem.

### 6. Iniciar a API

```powershell
uv run fastapi dev app/main.py
```

- API: http://127.0.0.1:8000
- Documentação interativa (Swagger): http://127.0.0.1:8000/docs

## Autenticação

- O cadastro e o login de usuário são abertos.
- O login devolve um token JWT.
- As rotas de cadastrar, editar e excluir exigem o token. Sem token, a API responde `401`.
- No `/docs`, use o botão **Authorize** para informar o login e testar as rotas protegidas.

## Estrutura do projeto

```
backend/
├── app/
│   ├── main.py          # cria a aplicação e registra os routers
│   ├── core/
│   │   ├── database.py  # conexão com o banco e sessão
│   │   └── security.py  # hash de senha e token JWT
│   ├── models/          # tabelas (SQLAlchemy)
│   ├── schemas/         # entrada e saída da API (Pydantic)
│   ├── crud/            # funções que acessam o banco
│   └── routers/         # rotas, uma por entidade
├── scripts/
│   └── create_tables.py # cria as tabelas no PostgreSQL
├── .env                 # variáveis de ambiente (não vai para o Git)
├── pyproject.toml
└── README.md
```

## Problemas comuns

| Erro | Causa provável |
|---|---|
| `uv` não é reconhecido | O PowerShell não foi reaberto depois da instalação |
| `password authentication failed` | Senha incorreta no `.env` |
| `database "..." does not exist` | O banco ainda não foi criado (passo 3) |
| `connection refused` | O serviço do PostgreSQL não está rodando |
| `ModuleNotFoundError: app` | O comando não foi executado dentro da pasta `backend/` |
| `Expected a Python module at: src\backend\__init__.py` | Remover a seção `[build-system]` do `pyproject.toml` |
| `psql` não é reconhecido | Usar o caminho completo do `psql.exe` ou criar o banco pelo pgAdmin |