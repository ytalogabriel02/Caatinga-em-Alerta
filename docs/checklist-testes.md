# Checklist de testes · Caatinga em Alerta

> **Atalho:** a maior parte deste checklist roda sozinha. Com a API ligada, na pasta `backend`, rode `uv run python -m scripts.testar_api`. O script executa as seções 1 a 4, mostra o que passou ou falhou e salva o relatório em `docs/resultado-testes.md`. A seção 4 é pulada enquanto a rota `POST /ocorrencias` não existir. As seções 5 e 6 (ocorrências e telas) continuam manuais.

Como usar manualmente: com a API ligada (`uv run fastapi dev app/main.py`), abra `http://127.0.0.1:8000/docs` e execute cada linha com **Try it out > Execute**. Marque `[x]` no que passou e anote o problema no que falhou.

Antes de começar: `create_tables`, `seed` e `seed_educacao` já executados.

**Token:** faça o teste U3, clique em **Authorize** (cadeado), informe e-mail e senha. A partir daí as rotas protegidas ficam liberadas. Para testar o `401`, use **Logout** no mesmo botão.

Data do teste: ____ / ____ / 2026 · Quem testou: ____________________

## 1. Usuários e login

| # | Rota | O que fazer | Esperado | OK |
|---|---|---|---|---|
| U1 | `POST /usuarios` | Cadastrar nome, e-mail novo e senha com 6+ caracteres | **201**, sem `senha_hash` na resposta | [ ] |
| U2 | `POST /usuarios` | Repetir o mesmo e-mail | **409** | [ ] |
| U2b | `POST /usuarios` | Senha com menos de 6 caracteres | **422** | [ ] |
| U3 | `POST /usuarios/login` | `username` = e-mail, `password` = senha | **200** com `access_token` | [ ] |
| U4 | `POST /usuarios/login` | Senha errada | **401** | [ ] |
| U5 | `GET /usuarios/eu` | Sem token (após Logout) | **401** | [ ] |
| U6 | `GET /usuarios/eu` | Com token | **200** com os dados do usuário | [ ] |

## 2. Listas de apoio (municípios, tipos, status)

Repetir cada linha para `/municipios`, `/tipos-ocorrencia` e `/status-ocorrencia`.

| # | Rota | O que fazer | Esperado | OK |
|---|---|---|---|---|
| A1 | `GET /municipios` | Sem token | **200**, lista com 32 municípios | [ ] |
| A1b | `GET /tipos-ocorrencia` | Sem token | **200**, 2 tipos (Queimada, Desmatamento) | [ ] |
| A1c | `GET /status-ocorrencia` | Sem token | **200**, 5 status em ordem | [ ] |
| A2 | `GET /municipios/{id}` | `id` = 1 | **200** | [ ] |
| A3 | `GET /municipios/{id}` | `id` = 9999 | **404** | [ ] |
| A4 | `POST /municipios` | Sem token | **401** | [ ] |
| A5 | `POST /municipios` | Com token, nome e uf novos | **201** | [ ] |
| A6 | `POST /municipios` | Repetir o mesmo corpo do A5 | **409** | [ ] |
| A7 | `PUT /municipios/{id}` | Com token, `id` do A5, nome alterado | **200** | [ ] |
| A8 | `PUT /municipios/{id}` | Com token, `id` = 9999 | **404** | [ ] |
| A9 | `DELETE /municipios/{id}` | Com token, `id` do A5 | **204** | [ ] |
| A10 | `DELETE /municipios/{id}` | Com token, o mesmo `id` de novo | **404** | [ ] |

## 3. Educação

| # | Rota | O que fazer | Esperado | OK |
|---|---|---|---|---|
| E1 | `GET /trilhas-aprendizagem` | Sem token | **200**, 3 trilhas | [ ] |
| E2 | `GET /conteudos-educativos` | Sem token | **200**, 6 conteúdos, cada um com `corpo` | [ ] |
| E3 | `GET /conteudos-educativos?trilha_id=2` | Filtro por trilha | **200**, só conteúdos da trilha 2 | [ ] |
| E4 | `GET /conteudos-educativos/{id}` | `id` = 9999 | **404** | [ ] |
| E5 | `POST /trilhas-aprendizagem` | Sem token | **401** | [ ] |
| E6 | `POST /conteudos-educativos` | Com token, `trilha_id` = 1, título, categoria, corpo | **201**, `autor_id` preenchido | [ ] |
| E7 | `POST /conteudos-educativos` | Com token, `trilha_id` = 9999 | **422** | [ ] |
| E8 | `PUT /conteudos-educativos/{id}` | Com token, `id` do E6, título alterado | **200** | [ ] |
| E9 | `DELETE /conteudos-educativos/{id}` | Com token, `id` do E6 | **204** | [ ] |
| E10 | `DELETE /trilhas-aprendizagem/{id}` | Com token, trilha que tem conteúdos | **409** (em uso) | [ ] |

## 4. Fotos da ocorrência (precisa de uma ocorrência já criada)

| # | Rota | O que fazer | Esperado | OK |
|---|---|---|---|---|
| F1 | `GET /ocorrencias/{id}/fotos` | `id` da ocorrência | **200**, lista (pode ser vazia) | [ ] |
| F2 | `GET /ocorrencias/{id}/fotos` | UUID inexistente | **404** | [ ] |
| F3 | `POST /ocorrencias/{id}/fotos` | Sem token | **401** | [ ] |
| F4 | `POST /ocorrencias/{id}/fotos` | Token do **dono** da ocorrência, `url_imagem` e `ordem` | **201** | [ ] |
| F5 | `POST /ocorrencias/{id}/fotos` | Token de **outro** usuário | **403** | [ ] |
| F6 | `DELETE /fotos/{foto_id}` | Token do dono | **204** | [ ] |

## 5. Ocorrências (rotas do João)

| # | Rota | O que fazer | Esperado | OK |
|---|---|---|---|---|
| O1 | `GET /ocorrencias/resumo` | Sem token | **200** com `total`, `em_validacao`, `confirmadas`, `encaminhadas` | [ ] |
| O2 | `GET /ocorrencias` | Sem token | **200** com `itens`, `total`, `pagina`, `limite` | [ ] |
| O3 | `POST /ocorrencias` | Sem token | **401** | [ ] |
| O4 | `POST /ocorrencias` | Com token, tipo e município do seed | **201**, `codigo` gerado | [ ] |
| O5 | `POST /ocorrencias` | `tipo_id` inexistente | **422** (ou 404, conforme o contrato) | [ ] |
| O6 | `GET /ocorrencias/{id}` | `id` do O4 | **200** | [ ] |
| O7 | `PUT /ocorrencias/{id}` | Token de outro usuário | **403** | [ ] |

## 6. Telas (frontend em `http://localhost:5173`, API ligada)

| # | Tela | O que verificar | OK |
|---|---|---|---|
| T1 | Início | Abre sem erro; mostra 3 conteúdos vindos da API; contador de ocorrências mostra número (ou "–" se `/ocorrencias/resumo` ainda não existir) | [ ] |
| T2 | Início, API desligada | Aparece o aviso de que não foi possível carregar, sem tela branca | [ ] |
| T3 | Educação | Mostra as 3 trilhas com seus conteúdos; os botões de trilha filtram | [ ] |
| T4 | Cadastro e login | Criar conta e entrar; o nome aparece no cabeçalho | [ ] |
| T5 | Registrar ocorrência | Exige login; ao enviar, a ocorrência aparece na listagem | [ ] |
| T6 | Listagem e detalhe | Filtros funcionam; detalhe mostra os dados | [ ] |
| T7 | Mapa | Os marcadores aparecem nas coordenadas | [ ] |

## Problemas encontrados

| # | Onde | O que aconteceu | Quem corrige | Resolvido |
|---|---|---|---|---|
|   |   |   |   | [ ] |
