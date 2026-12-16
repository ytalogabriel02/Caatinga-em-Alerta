# Resultado dos testes automáticos

Executado em 16/12/2026 18:38. Total: 35 passaram, 0 falharam, 6 puladas.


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
| F1 | Listar fotos | - | pulado: rota POST /ocorrencias ainda não existe na API | pulado |
| F2 | Listar fotos de ocorrência inexistente | - | pulado: rota POST /ocorrencias ainda não existe na API | pulado |
| F3 | Adicionar foto sem token | - | pulado: rota POST /ocorrencias ainda não existe na API | pulado |
| F4 | Adicionar foto como dono | - | pulado: rota POST /ocorrencias ainda não existe na API | pulado |
| F5 | Adicionar foto como outro usuário | - | pulado: rota POST /ocorrencias ainda não existe na API | pulado |
| F6 | Excluir foto | - | pulado: rota POST /ocorrencias ainda não existe na API | pulado |
