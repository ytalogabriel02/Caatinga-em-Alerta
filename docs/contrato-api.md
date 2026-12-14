# Contrato da API · Caatinga em Alerta

Documento do grupo para o front (Maria) e o back (João) trabalharem em paralelo.
Os itens marcados **[PROPOSTA]** precisam de decisão do João. Última revisão: 13/12/2026.

- **URL base (local):** `http://localhost:8000`
- **Documentação interativa:** `http://localhost:8000/docs`
- **Formato:** JSON, exceto o login (formulário).
- **IDs:** `usuarios` e `ocorrencias` usam UUID (texto). `municipios`, `tipos`, `status`, `trilhas` e `conteudos` usam inteiro.

## Autenticação
Rotas **protegidas** exigem o cabeçalho `Authorization: Bearer <token>`.
Sem token ou com token inválido: **401**.

## Códigos de resposta
| Código | Quando |
|---|---|
| 200 | Deu certo (GET, PUT) |
| 201 | Criado (POST) |
| 204 | Excluído, sem corpo (DELETE) |
| 401 | Sem token ou token inválido |
| 403 | Logado, mas sem permissão (ex.: editar ocorrência de outro usuário) |
| 404 | Item não existe |
| 409 | Duplicado ou em uso por outra tabela |
| 422 | Dado inválido (campo faltando ou no formato errado) |

Erros vêm como `{"detail": "mensagem"}`.

## 1. Usuários e login

### POST /usuarios  · público · cadastro
```json
{ "nome_completo": "Ana Souza", "email": "ana@email.com", "senha": "123456", "municipio_id": 17 }
```
`municipio_id` é opcional. Resposta **201** (nunca devolve a senha):
```json
{ "id": "b1e2...-uuid", "nome_completo": "Ana Souza", "email": "ana@email.com", "tipo_usuario": "cidadao", "municipio_id": 17 }
```
E-mail repetido: **409**. Senha: mínimo 6 caracteres.

### POST /usuarios/login  · público
**Atenção: é formulário, não JSON.** Campos `username` (o e-mail) e `password`.
```js
const corpo = new URLSearchParams({ username: email, password: senha });
fetch(`${API}/usuarios/login`, { method: "POST", body: corpo });
```
Resposta **200**:
```json
{ "access_token": "eyJhbGciOi...", "token_type": "bearer" }
```
Credenciais erradas: **401**.

### GET /usuarios/eu  · protegida **[PROPOSTA]**
Devolve o usuário do token (para o front mostrar o nome no cabeçalho).

## 2. Listas de apoio (públicas para ler)
Usadas para preencher formulários e filtros.

| Rota | GET | POST, PUT, DELETE |
|---|---|---|
| `/municipios` e `/municipios/{id}` | público | protegidas |
| `/tipos-ocorrencia` e `/tipos-ocorrencia/{id}` | público | protegidas |
| `/status-ocorrencia` e `/status-ocorrencia/{id}` | público | protegidas |

Exemplos de item:
```json
{ "id": 17, "nome": "Pau dos Ferros", "uf": "RN" }
{ "id": 1, "nome": "Queimada", "descricao": "Fogo em vegetação, pasto ou área rural." }  // descricao é obrigatória
{ "id": 2, "nome": "Em validação", "ordem_etapa": 2 }
```
Listas aceitam `?skip=0&limit=100`.

## 3. Ocorrências

### GET /ocorrencias  · público
Filtros (todos opcionais): `busca` (texto no título), `tipo_id`, `status_id`, `municipio_id`, `pagina` (começa em 1), `limite` (padrão 12).
```json
{
  "itens": [
    { "id": "uuid", "codigo": "CA-2026-0001", "titulo": "Fogo em área de pasto",
      "tipo": { "id": 1, "nome": "Queimada" },
      "status": { "id": 2, "nome": "Em validação" },
      "municipio": { "id": 17, "nome": "Pau dos Ferros" },
      "nivel_risco": "alto", "latitude": -6.1089, "longitude": -38.2047,
      "data_registro": "2026-12-12T15:30:00", "foto_capa": "https://..." }
  ],
  "total": 37, "pagina": 1, "limite": 12
}
```
**[PROPOSTA]** a lista já traz `tipo`, `status` e `municipio` como objeto pequeno, para o front não precisar de 3 chamadas extras.

### GET /ocorrencias/resumo  · público
**Declarar antes de `/ocorrencias/{id}`.** Alimenta os 4 cards:
```json
{ "total": 37, "em_validacao": 8, "confirmadas": 12, "encaminhadas": 5 }
```

### GET /ocorrencias/{id}  · público
Tudo da lista mais: `descricao`, `extensao_estimada`, `prioridade`, `origem_registro`, `anonima`, `autor` (`null` ou `"Anônimo"` se `anonima = true`), `fotos` (lista de `{id, url_imagem, ordem}`).

### POST /ocorrencias  · protegida
```json
{
  "titulo": "Fogo em área de pasto",
  "descricao": "Fumaça visível da estrada...",
  "tipo_id": 1, "municipio_id": 17,
  "latitude": -6.1089, "longitude": -38.2047,
  "extensao_estimada": 2.5,
  "nivel_risco": "alto",
  "anonima": false,
  "fotos": ["https://exemplo.com/foto1.jpg"]
}
```
**[PROPOSTA]** o servidor preenche sozinho: `usuario_id` (do token), `codigo`, `data_registro`, `status_id` inicial = "Recebida", e grava a primeira linha do histórico. `anonima` só esconde o nome na exibição, o usuário continua guardado. `fotos` é opcional (links).
Resposta **201** com a ocorrência completa.

### PUT /ocorrencias/{id}  · protegida
Mesmos campos do POST. Só o dono da ocorrência edita (outro usuário: **403**). Mudança de status é feita pelo histórico (abaixo).

### DELETE /ocorrencias/{id}  · protegida
Só o dono. **204**.

### Valores permitidos **[PROPOSTA]**
| Campo | Valores |
|---|---|
| `nivel_risco` | `baixo`, `medio`, `alto` |
| `prioridade` | `normal`, `alta`, `urgente` |
| `origem_registro` | `cidadao`, `monitor`, `sistema` |

## 4. Fotos e histórico (nível Importante)

| Rota | Método | Protegida | Observação |
|---|---|---|---|
| `/ocorrencias/{id}/fotos` | GET | Não | Lista `{id, url_imagem, ordem}` |
| `/ocorrencias/{id}/fotos` | POST | Sim | Corpo: `{ "url_imagem": "https://...", "ordem": 1 }` |
| `/fotos/{foto_id}` | DELETE | Sim | Só o dono da ocorrência |
| `/ocorrencias/{id}/historico` | GET | Não | Linha do tempo de status |
| `/ocorrencias/{id}/historico` | POST | Sim | Corpo: `{ "status_id": 3, "observacao": "Confirmada em campo" }` |

O POST do histórico também atualiza o `status_id` da ocorrência.

## 5. Educação (nível Importante)

| Rota | Método | Protegida |
|---|---|---|
| `/trilhas-aprendizagem`, `/trilhas-aprendizagem/{id}` | GET | Não |
| `/trilhas-aprendizagem` (+ `/{id}`) | POST, PUT, DELETE | Sim |
| `/conteudos-educativos`, `/conteudos-educativos/{id}` | GET | Não |
| `/conteudos-educativos` (+ `/{id}`) | POST, PUT, DELETE | Sim |

`/conteudos-educativos` aceita `?trilha_id=` e `?categoria=`. Exemplos:
```json
{ "id": 1, "titulo": "Conheça a Caatinga", "ordem_exibicao": 1 }
{ "id": 4, "trilha_id": 1, "titulo": "Por que o fogo é perigoso", "categoria": "prevencao" }
```

## 6. Se sobrar tempo
`/orgaos-responsaveis`, `/ocorrencias/{id}/encaminhamentos`, `/notificacoes`, `/preferencias-notificacao`. Seguem o mesmo molde (GET público ou do próprio usuário, escrita protegida).

## 7. Armadilhas
1. Login com `URLSearchParams`, não JSON.
2. Rotas protegidas: `Authorization: Bearer <token>`.
3. `CORSMiddleware` ligado no `main.py`.
4. `/ocorrencias/resumo` antes de `/ocorrencias/{id}`.
5. Ordem de teste: rodar o seed antes de criar ocorrências (precisam de tipo e município).
