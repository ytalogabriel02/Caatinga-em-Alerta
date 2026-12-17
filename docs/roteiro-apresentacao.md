# Roteiro da apresentação · Caatinga em Alerta

Apresentação: sexta-feira de manhã. Três pessoas. **Combinem o tempo total com o professor e dividam proporcionalmente.** As falas abaixo são para você adaptar com as suas palavras: o professor percebe quando se lê um texto decorado.

## Antes de entrar na sala (checklist de 10 minutos)

- [ ] PostgreSQL rodando (serviço ligado)
- [ ] Terminal 1, pasta `backend`: `uv run fastapi dev app/main.py` sem erros
- [ ] Terminal 2, pasta `frontend`: `npm run dev` e abrir `http://localhost:5173`
- [ ] Abas abertas: `/docs` da API, o site e o slide
- [ ] Já existem no banco: 1 usuário de demonstração e 2 ou 3 ocorrências com foto (não deixar para criar na hora)
- [ ] Notebook carregado, internet testada, `.env` **fora** da tela e do compartilhamento
- [ ] Plano B: prints da demo na pasta `prototipo/` ou nos slides, para o caso de a API não subir

## Ordem sugerida

| Bloco | Quem | Conteúdo | Tela |
|---|---|---|---|
| 1 | Ytalo | Problema, quem sofre e a solução | Slides |
| 2 | Maria | Telas e experiência (protótipo e site real) | Slides e site |
| 3 | João | Arquitetura, segurança e ocorrências | Slides e `/docs` |
| 4 | Ytalo | Banco de dados, educação e testes | Diagrama e `/docs` |
| 5 | Todos | Demonstração ao vivo | Site |
| 6 | Todos | Conclusão e perguntas | Slides |

## Bloco 1: Problema e solução (Ytalo)

Pontos para falar (use os números sempre com a fonte):

1. A Caatinga é o único bioma exclusivamente brasileiro e sofre forte pressão por queimadas e desmatamento.
2. No Rio Grande do Norte, os focos de incêndio se concentram no Oeste Potiguar, principalmente de agosto a janeiro. A maior parte das queimadas tem origem humana (estimativa citada em estudo).
3. Em 2023 o MapBiomas Alerta registrou 9.135 hectares de vegetação nativa desmatados no estado, 161% a mais que em 2022.
4. Os dados de satélite existem (INPE, MapBiomas), mas são difíceis de ler para quem não é da área e não há um canal local e simples para o cidadão registrar o que vê.
5. Nossa solução: mapa de ocorrências, denúncia colaborativa com localização e foto, e conteúdos educativos.
6. Quem usa: moradores e produtores rurais, estudantes e professores, entidades de preservação.

Fecho: "O sistema é a evolução do nosso Projeto Integrador, como o professor recomendou."

## Bloco 4: Banco, educação e testes (Ytalo)

**Banco de dados** (mostrar `modelagem-banco-de-dados/modelo-banco-atualizado.png`):

- 14 tabelas. O núcleo é `ocorrencias`, ligada a tipo, status, município e usuário.
- `usuario_id` é opcional em ocorrências, para permitir denúncia anônima.
- E-mail do usuário é único. Preferências de notificação são 1:1 com o usuário.
- Campos com poucas opções (nível de risco, prioridade, origem, tipo de usuário) são enums, para não aceitar texto livre.
- `ocorrencia_status_historico` guarda cada mudança de status (quem, quando, observação).

**Educação** (mostrar a página Educação): trilhas com conteúdos vindos do banco. Os textos de impacto vêm do nosso Projeto Integrador, com as fontes.

**Testes** (mostrar o `/docs`): "Fizemos um checklist de testes: rota protegida sem token dá 401, item inexistente dá 404, duplicado dá 409, dado inválido dá 422." Executar uma rota ao vivo (GET público e um POST sem token).

## Bloco 5: Demonstração ao vivo (roteiro de cliques)

1. **Início:** abrir o site. Mostrar os números e os conteúdos vindos da API.
2. **Educação:** abrir uma trilha e filtrar.
3. **Cadastro e login:** criar uma conta e entrar. O nome aparece no cabeçalho.
4. **Registrar ocorrência:** preencher tipo, município, descrição e localização. Enviar.
5. **Listagem e detalhe:** achar a ocorrência criada, abrir o detalhe.
6. **Mapa:** mostrar o marcador no lugar certo.
7. **`/docs`:** mostrar a mesma ocorrência na API e uma rota protegida devolvendo 401 sem token.

Se algo falhar: dizer calmamente o que seria mostrado e passar para os prints. Não improvisar correção na frente de todos.

## Perguntas que o professor pode fazer (e respostas curtas)

**Por que FastAPI?** Gera a documentação (`/docs`) sozinho, valida os dados com Pydantic e suporta código assíncrono.

**O que é JWT?** Um token que o servidor entrega no login. O front manda esse token em cada pedido e o servidor confere quem é. Sem token válido, 401.

**Como a senha é guardada?** Nunca em texto. Guardamos só o hash (bcrypt). Nem nós conseguimos ver a senha de ninguém.

**O que é assíncrono aqui?** O servidor atende outros pedidos enquanto espera o banco responder (`async` e `await` com SQLAlchemy assíncrono).

**Por que separar schema, crud e router?** Cada camada tem uma função: o schema valida entrada e saída, o crud conversa com o banco, o router define as rotas e os códigos HTTP.

**Por que a rota `/ocorrencias/resumo` vem antes de `/ocorrencias/{id}`?** Se viesse depois, o FastAPI trataria a palavra "resumo" como se fosse um id.

**Por que enum em vez de texto livre?** Para o banco só aceitar valores válidos e as telas e filtros serem consistentes.

**O que é o 401, o 403 e o 404?** 401: não está logado. 403: está logado, mas não tem permissão. 404: não existe.

**Por que React?** (Resposta da Maria ou do João.) Componentes reaproveitáveis, rotas no navegador e o estado de login compartilhado entre as telas.

**O que vocês usaram de IA?** Seja direto: usamos o Figma Make no protótipo e o Claude como assistente para explicar conceitos e gerar código-base. Todo código foi lido, testado e é explicado por quem o entregou.

**O que ficou de fora?** Seja honesto: citar o que não deu tempo (por exemplo notificações, órgãos e encaminhamentos, se for o caso) e dizer como seria o próximo passo.

## Regras do grupo para a apresentação

- Cada um precisa saber explicar qualquer arquivo que tem o seu nome.
- Quem não sabe responde: "Essa parte é do [nome]" e passa a palavra. Nunca inventar.
- Ensaiar uma vez com cronômetro na quinta à noite.
