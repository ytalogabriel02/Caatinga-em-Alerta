# Resultado dos testes automáticos

Executado em 17/12/2026 07:26. Total: 56 passaram, 0 falharam, 0 puladas.


## 1. Usuários e login

| # | Teste | Esperado | Obtido | Resultado |
|---|---|---|---|---|
| U1 | Cadastrar usuário | 201 | 201 | passou |
| U1b | Resposta não devolve senha | sem senha | sem senha | passou |
| U2 | E-mail repetido | 409 | 409 | passou |
| U2b | Senha curta | 422 | 422 | passou |
| U3 | Login correto | 200 | 200 | passou |
| U4 | Login com senha errada | 401 | 401 | passou |
| U5 | /usuarios/eu sem token | 401 | 401 | passou |
| U6 | /usuarios/eu com token | 200 | 200 | passou |

## 2. Listas de apoio (municípios, tipos, status)

| # | Teste | Esperado | Obtido | Resultado |
|---|---|---|---|---|
| A1 | Listar municípios (32 ou mais) | 200 | 200 | passou |
| A1b | Listar tipos (2 ou mais) | 200 | 200 | passou |
| A1c | Listar status (5 ou mais) | 200 | 200 | passou |
| A2 | Buscar município existente | 200 | 200 | passou |
| A3 | Buscar município inexistente | 404 | 404 | passou |
| A4 | Cadastrar município sem token | 401 | 401 | passou |
| A4b | Cadastrar tipo sem token | 401 | 401 | passou |
| A4c | Cadastrar status sem token | 401 | 401 | passou |
| A6b | Cadastrar tipo repetido | 409 | 409 | passou |
| A6c | Cadastrar status repetido | 409 | 409 | passou |
| A5 | Cadastrar município com token | 201 | 201 | passou |
| A6 | Cadastrar município repetido | 409 | 409 | passou |
| A7 | Editar município | 200 | 200 | passou |
| A8 | Editar município inexistente | 404 | 404 | passou |
| A9 | Excluir município | 204 | 204 | passou |
| A10 | Excluir município de novo | 404 | 404 | passou |

## 3. Educação (trilhas e conteúdos)

| # | Teste | Esperado | Obtido | Resultado |
|---|---|---|---|---|
| E1 | Listar trilhas (3 ou mais) | 200 | 200 | passou |
| E2 | Listar conteúdos (6 ou mais, com corpo) | 200 | 200 | passou |
| E3 | Filtrar conteúdos por trilha | 200 | 200 | passou |
| E4 | Buscar conteúdo inexistente | 404 | 404 | passou |
| E5 | Cadastrar trilha sem token | 401 | 401 | passou |
| E6 | Cadastrar conteúdo com token (autor preenchido) | 201 | 201 | passou |
| E7 | Cadastrar conteúdo com trilha inexistente | 422 | 422 | passou |
| E8 | Editar conteúdo | 200 | 200 | passou |
| E8b | Editar conteúdo inexistente | 404 | 404 | passou |
| E9 | Excluir conteúdo | 204 | 204 | passou |
| E10 | Excluir trilha que tem conteúdos (deve recusar) | 409 | 409 | passou |

## 4. Fotos da ocorrência

| # | Teste | Esperado | Obtido | Resultado |
|---|---|---|---|---|
| F1 | Listar fotos | 200 | 200 | passou |
| F2 | Listar fotos de ocorrência inexistente | 404 | 404 | passou |
| F3 | Adicionar foto sem token | 401 | 401 | passou |
| F4 | Adicionar foto como dono | 201 | 201 | passou |
| F5 | Adicionar foto como outro usuário | 403 | 403 | passou |
| F6 | Excluir foto como dono | 204 | 204 | passou |

## 5. Ocorrências (cadastro, detalhe, listagem, resumo)

| # | Teste | Esperado | Obtido | Resultado |
|---|---|---|---|---|
| O1 | Cadastrar ocorrência | 201 | 201 | passou |
| O1b | Código gerado (CA-AAAA-...) | começa com CA- | CA- | passou |
| O2 | Cadastrar sem token | 401 | 401 | passou |
| O3 | Detalhe da ocorrência | 200 | 200 | passou |
| O4 | Detalhe de ocorrência inexistente | 404 | 404 | passou |
| O5 | Listagem pública | 200 | 200 | passou |
| O5b | Listagem traz itens, total, pagina e limite | chaves presentes | ok | passou |
| O6 | Filtro por tipo | 200 | 200 | passou |
| O7 | Busca por texto acha a ocorrência de teste | total >= 1 | 3 | passou |
| O8 | Paginação (limite=1 devolve no máximo 1 item) | <= 1 | 1 | passou |
| O8b | Página 0 é recusada | 422 | 422 | passou |
| O9 | Resumo para os cards | 200 | 200 | passou |
| O9b | Resumo tem total, em_validacao, confirmadas e encaminhadas | chaves presentes | ok | passou |
| O10 | Editar ocorrência de outro usuário | 403 | 403 | passou |
| O11 | Excluir como dono | 204 | 204 | passou |
