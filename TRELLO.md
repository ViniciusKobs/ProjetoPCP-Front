# Quadro Trello — Projeto PCP

Quadro simulado do projeto PCP (**PCP-Back** + **PCP-Front**), montado a partir do histórico de commits dos dois repositórios. Cada card é uma entrega do projeto; os commits listados em cada um são os que a implementaram.

- **Backend:** [ProjetoPCP-Back](https://github.com/PedroBaumhardt/ProjetoPCP-Back), FastAPI + SQLAlchemy async + PostgreSQL, de 09/11/2026 a 29/11/2026
- **Frontend:** ProjetoPCP-Front, Vue 3 + Vite + Vuetify + Pinia, de 09/11/2026 a 30/11/2026

Os cards de backend usam o prefixo `BE-` e os de frontend, `FE-`.

| Lista             | Backend | Frontend |
|-------------------|:-------:|:--------:|
| 📋 Backlog        | 9       | 7        |
| 🚧 Em desenvolvimento | 0   | 0        |
| ✅ Concluído      | 28      | 20       |

---

## 📋 Backlog

### Backend

#### BE-29 · Rotas de relatórios para o dashboard
`backend` `relatórios`

O dashboard do frontend já tem os componentes de relatório (gráficos de pizza mensal/anual e tabela de pedidos), mas eles mostram "Relatório não implementado" porque a API não tem as rotas.

- [ ] `GET /reports/charts/sales?month=&year=` no formato de relatório de gráfico (`title`, `header`, `chart`)
- [ ] `GET /reports/tables/orders` no formato de tabela (`TableView` com header declarado)

#### BE-30 · Paginação nas listagens
`backend` `listagens`

As rotas `/all` devolvem todas as linhas e ignoram os parâmetros `page` e `limit`. Com mais dados, as listagens precisam vir paginadas.

- [ ] Aceitar `page` e `limit` em todas as rotas `/all`
- [ ] Devolver o total de registros junto da tabela

#### BE-31 · Recuperação de senha
`backend` `auth`

Hoje não há como recuperar uma senha esquecida.

- [ ] Rota para solicitar a recuperação, com envio de token por e-mail
- [ ] Rota para definir a nova senha a partir do token, com as mesmas regras do cadastro

#### BE-32 · Autorização por perfil de usuário
`backend` `auth`

O `UserModel` já tem o campo `role` e o token o carrega, mas nenhuma rota restringe acesso por perfil.

- [ ] Definir os perfis (ex.: administrador, operador)
- [ ] Restringir importação e operações da fila de produção por perfil

#### BE-33 · Cancelamento de pedido
`backend` `pedidos`

O pedido tem o status `cancelado`, mas não há rota que o cancele. Hoje só a ordem de produção pode ser cancelada.

- [ ] `PUT /order/{id}/cancel`, cancelando também a ordem de produção vinculada

#### BE-34 · Header e filtros para recursos e estruturas de produto
`backend` `listagens`

Pedidos, produtos, ordens de produção, materiais e clientes já têm header declarado; `GET /resource/all` e `GET /product-structure/all` ainda montam a tabela a partir das linhas.

- [ ] Header declarado para recursos e estruturas
- [ ] Filtros e `order_by` nas duas listagens

#### BE-35 · Notificações
`backend`

O frontend tem o espaço de notificações no header esperando uma API.

- [ ] Gerar notificações para eventos relevantes (ordem concluída, estoque insuficiente no start, pedido atrasado)
- [ ] Rotas para listar e marcar como lidas

#### BE-36 · Liberar estoque reservado ao cancelar ordem
`backend` `estoque` `ordens de produção`

O `start` reserva os materiais da ordem, mas o `cancel` de uma ordem `em_producao` não devolve ao estoque livre o que foi reservado e ainda não foi consumido.

- [ ] No cancelamento, liberar a reserva restante de cada material da estrutura

#### BE-37 · Testes automatizados
`backend` `qualidade`

O projeto não tem testes. Prioridade para as regras do `ProductionOrderService`: fila, recálculo de datas, reserva e consumo por lote.

- [ ] Configurar pytest com banco de testes
- [ ] Testes do ciclo da ordem de produção e da importação

### Frontend

#### FE-21 · Relatórios reais no dashboard
`frontend` `dashboard` · depende de **BE-29**

Alimentar os gráficos de pizza e a tabela de pedidos do dashboard com as rotas de relatório quando elas existirem.

#### FE-22 · Paginação real nas tabelas
`frontend` `tabelas` · depende de **BE-30**

O `ReportTableCard` já tem paginação, mas hoje ela é sobre todas as linhas recebidas. Passar a enviar `page` e `limit` e usar o total da API.

#### FE-23 · Telas de recuperação de senha
`frontend` `auth` · depende de **BE-31**

As páginas `ForgotPasswordPage` e `ResetPasswordPage` já existem no roteador, mas estão vazias. Falta também o link "Esqueci minha senha" na tela de login.

#### FE-24 · Página 404
`frontend`

`NotFound.vue` ainda é um placeholder. Mostrar mensagem e botão de volta para o dashboard.

#### FE-25 · Página de recursos
`frontend` · depende de **BE-34**

A API já tem `GET /resource/all` e `GET /resource/{id}`, mas não há página para recursos (máquinas e postos de trabalho) no frontend.

#### FE-26 · Notificações no header
`frontend` · depende de **BE-35**

O sino do header ainda não vem da API (TODO em `AppHeader.vue`).

#### FE-27 · Testes automatizados
`frontend` `qualidade`

- [ ] Configurar Vitest
- [ ] Testes de `utils/` (filtros, ordenação, datas, validadores) e dos componentes genéricos de tabela e formulário

---

## 🚧 Em desenvolvimento

_Nenhum card em desenvolvimento._

---

## ✅ Concluído

### Backend

#### BE-01 · Setup do projeto FastAPI
`backend` `infra`

Estrutura inicial da API: entrypoint FastAPI, roteador central, gerência de dependências com `uv` e organização em `app/cmd` e `app/core`.

Commits: `50b0460` Init

#### BE-02 · Arquitetura em camadas e classes base
`backend` `arquitetura`

Definir o fluxo `Router → Controller → Service → Repository → Model` e as classes genéricas que todas as entidades estendem.

- [x] `BaseModel` com `id` UUID, `created_at` e `updated_at`
- [x] `BaseRepository[T]` e `BaseService[T]` com CRUD genérico
- [x] `BaseController`

Commits: `7ef8a3c`, `b7bb2bf` BaseClasses + Starting Models · `f5d24be` CRUD Repositories

#### BE-03 · Conexão com PostgreSQL e configuração por ambiente
`backend` `infra`

- [x] `Settings` lendo o `.env` e `.env.example` com as variáveis
- [x] Engine e sessão async (`asyncpg`) injetadas por requisição (`SessionDep`)
- [x] `lifespan` da aplicação
- [x] `docker-compose` do banco para desenvolvimento

Commits: `587bcdf` DB + .env + Constraint fix at models · `e718e2d` .env.example · `30e8284` docker compose do banco

#### BE-04 · Migrations com Alembic
`backend` `banco`

Alembic configurado para ler a URL do banco do `Settings` e o metadata do `BaseModel`, com a migration inicial de todas as tabelas.

Commits: `b4c3fdf` Alembic · `86248f6` Migration

#### BE-05 · Modelagem do domínio PCP
`backend` `banco`

Modelar as entidades do PCP. A primeira versão (receitas, passos e entradas/saídas) foi refeita para seguir o layout dos arquivos de importação.

- [x] Recurso, Material, Produto, Roteiro, Passo do roteiro
- [x] Estrutura de produto e Componente
- [x] Estoque, Cliente, Pedido, Ordem de produção, Usuário
- [x] Repositório para cada entidade

Commits: `b92d422` Models · `4574516` DB new Tables · `c6d4660`, `057963f` DB Refactor

#### BE-06 · Importação de dados via JSON
`backend` `importação`

Rotas `POST /import/<arquivo>` que recebem um JSON (array de objetos), validam o layout e gravam tudo numa transação: se um item falha, nada é importado.

- [x] Recursos, materiais, produtos (com roteiro e passos), estruturas (com componentes), estoque, pedidos (cliente buscado ou criado pelo nome) e ordens de produção
- [x] Layout validado com Pydantic (`422` com a lista de erros)
- [x] Regras de domínio: códigos inexistentes, pedido de produto inativo, ordem abaixo do lote mínimo, ordem de produto diferente do pedido (`400`)
- [x] Retorno `{ "imported": n }`

Commits: `74b2994` Starting Import endpoint · `bda8aa8` Starting import · `19593f2` Finalizando import · `d2de6b7` Fixes

#### BE-07 · Arquivos seed para importação
`backend` `importação`

Arquivos de exemplo em `seeds/` para popular o banco na ordem de importação.

Commits: `aeaabd9` Arquivos SEED para importação criados

#### BE-08 · Cadastro e login com JWT
`backend` `auth`

- [x] `POST /auth/signin` (cadastro) e `POST /auth/login`, ambos devolvendo o token
- [x] Senha com hash bcrypt (`pwdlib`)
- [x] Regras de senha: 8+ caracteres, no máximo 72 bytes, maiúscula, minúscula, número e caractere especial
- [x] Geração de token por porta + adapter (`TokenPort` / `JWTTokenAdapter`)

Commits: `c9111ed`, `c3ec23f` Login + Views · `d2de6b7` Fixes · `008ac57` Melhorias nas rotas

#### BE-09 · Envelope padrão de resposta
`backend` `api`

Toda resposta segue o mesmo formato (`data`, `info.message`, `info.type`, `error`), com `SuccessView` e `ErrorView`.

Commits: `c9111ed` Login + Views · `c8bb063` correcao na resposta das views · `763fd12` Correcao no encoder das respostas nas views

#### BE-10 · Listagens em formato de tabela (TableView)
`backend` `api`

As rotas `/all` devolvem os dados em formato tabular (`TableSchema` / `TableView`), prontos para o frontend montar as tabelas.

- [x] Montagem da tabela a partir da lista de registros
- [x] Correção do crash com tabelas vazias

Commits: `f122204`, `dbc4dc7` Table View · `0bde3f4` Correção crash na exibição de tabelas vazias · `c86802f`, `5d6aad4` Correções no table schema

#### BE-11 · Middleware de autenticação
`backend` `auth`

Middleware que exige `Authorization: Bearer <token>` em todas as rotas, exceto login e cadastro, respondendo `401` para token ausente, inválido ou expirado.

Commits: `c74efb1` Auth middleware · `72e35f0` Movi a pasta de middlewares · `857338e` Corrigido erro bloqueante por import errado · `8115a29` Metodo estatico no middleware

#### BE-12 · Rotas de consulta de todos os recursos
`backend` `api`

`GET /all` e `GET /{id}` para recursos, materiais, produtos, estruturas de produto, pedidos e ordens de produção, com controller e service de cada um. As rotas `/all` passaram depois a receber os query params.

Commits: `ddb3eff` Created route modules · `c74efb1` All GetAll and GetID · `008ac57` Melhorias nas rotas · `a0fe1af` Get all melhores · `6668f9c` Correção bug do ultimo commit

#### BE-13 · Criação de ordem de produção
`backend` `ordens de produção`

`POST /production-order/` cria a ordem no status `liberada`, exigindo `quantidade_planejada ≥ lote_minimo` do produto.

Commits: `2c3ae2c` Inicio de implementação de rotas mais complexas · `746c4d3` Create ordem producao

#### BE-14 · Prioridade de pedidos e ordens de produção
`backend` `pedidos` `ordens de produção`

`PUT /order/{id}/priority` e `PUT /production-order/{id}/priority`, com um vocabulário único em toda a API: `baixa`, `normal`, `alta`.

Commits: `2c3ae2c` · `746c4d3` · `14474aa` Finalizando codigo

#### BE-15 · Iniciar e cancelar ordem de produção
`backend` `ordens de produção`

- [x] `PUT /production-order/{id}/start`: `liberada → em_producao`
- [x] `PUT /production-order/{id}/cancel`: cancela a ordem (exceto concluída), tira da fila e recalcula as datas das seguintes

Commits: `a77679e` Cancel endpoint + Start endpoint implemented · `b80be6d` Correção comportamento do cancel

#### BE-16 · Reserva de estoque e entrada de material
`backend` `estoque`

- [x] O `start` reserva `qtd_por_unidade × quantidade_planejada` de cada material da estrutura do produto
- [x] `PUT /material/{id}/stock/add/{amount}` para entrada de estoque
- [x] `GET /material/{id}/stock`

Commits: `87c3c0c` Endpoint de start agora reserva materiais + endpoint pra aumentar quantidade no estoque

#### BE-17 · Fila de programação com recálculo de datas
`backend` `ordens de produção`

As ordens na fila têm posição única `≥ 0` (`-1` fica fora da fila). Entrar, sair ou mudar de posição recalcula em cascata as datas previstas de início e fim: cada ordem começa quando a anterior termina, usando o tempo de produção do roteiro.

- [x] Índice único parcial em `sequencia_programacao` (migration)
- [x] `PUT /production-order/{id}/sequence-number` para reposicionar na fila

Commits: `b80be6d` Funções auxiliares em ProductionOrderService.py · `f3d5ec2`, `342a7af` update_sequence_number

#### BE-18 · Produção por lote
`backend` `ordens de produção` `estoque`

`PUT /production-order/{id}/produce` produz um lote (`lote_minimo` do produto) por chamada, consumindo da reserva. O último lote é parcial, de modo que o total consumido feche com o reservado. Ao atingir a quantidade planejada, a ordem é concluída e recebe `data_conclusao`.

Commits: `3390eb5` Iniciando Produce · `b9c6c7b` Terminei ProductionOrderService

#### BE-19 · Criação de pedido com ordem de produção vinculada
`backend` `pedidos`

`POST /order/` cria o pedido como `pendente` e, junto, a ordem de produção vinculada pelo número do pedido.

Commits: `14474aa` Finalizando codigo

#### BE-20 · Documentação da API e collection do Postman
`backend` `docs`

README com stack, arquitetura, setup, autenticação, formato de resposta, endpoints e regras do ciclo da ordem de produção; collection do Postman com todas as rotas.

Commits: `baba1d8` README · `01eaf0c` Postman collection

#### BE-21 · Rotas de cliente
`backend` `clientes`

`GET /client/all` (com header declarado) e `GET /client/{id}`, usados pelo formulário de pedido no frontend.

Commits: `058c0b7` Rotas de cliente · `081d80e` Header declarado para a tabela de clientes (PR #3)

#### BE-22 · Headers declarados para as tabelas
`backend` `api` · PR #1

`TableView` aceita um header com `label`, `type` e `hidden` de cada coluna. A tabela sai só com as colunas do header, na ordem dele, mesmo sem linhas. Os tipos são os que o frontend sabe exibir (`uuid`, `text`, `number`, `currency`, `ratio`, `date`, `list`, `enum`).

Commits: `49dddd1` Headers declarados para as tabelas · `b906fc4` Comentarios em portugues e sem docstrings

#### BE-23 · Códigos gerados pelo banco
`backend` `banco` · PR #2

Recursos (`R01`), materiais (`M001`), produtos (`P001`), pedidos (`PED-0001`) e ordens de produção (`OP-0001`) passam a ter o código gerado por sequence no Postgres. Códigos informados na importação são mantidos e adiantam a sequence (trigger + advisory lock). O número fica opcional em `POST /order/` e `POST /production-order/`.

Commits: `e5c9bad` Codigos gerados pelo banco · `d9210d5` Alinhamento dos comentarios

#### BE-24 · Filtros e ordenação na listagem de pedidos
`backend` `pedidos` · PR #4

- [x] Filtros por número (contém), produto, datas (igual) e prioridade/status (vários valores separados por vírgula)
- [x] `order_by=coluna` / `order_by=-coluna`, com prioridade e status na ordem do fluxo

Commits: `3182feb` Filtros na listagem de pedidos · `9ea46dc` Ordenacao na listagem de pedidos

#### BE-25 · Produtos: header, filtros e rota de estrutura
`backend` `produtos` · PR #5

- [x] Header declarado em `GET /product/all`
- [x] Filtros por código e descrição
- [x] `GET /product/{id}/structure`: componentes do produto (material, quantidade, perda) em formato de tabela

Commits: `d7c4242` · `e699ef8` · `963499d`

#### BE-26 · Ordens de produção: header, filtros e ordenação
`backend` `ordens de produção` · PR #6

- [x] Header declarado e filtros por número, pedido, produto, datas, prioridade e status
- [x] `order_by` com ordens fora da fila e valores vazios sempre no fim
- [x] Sem `order_by`, a listagem segue a fila de programação

Commits: `8122ab3` · `6a31bd8` · `fedddae`

#### BE-27 · Materiais: header, filtros e ordenação
`backend` `materiais` · PR #7

Header declarado, filtros por código, descrição e tipo, e `order_by` em `GET /material/all`.

Commits: `7cff313` Header, filtros e ordenacao na listagem de materiais

#### BE-28 · Padronização do código
`backend` `qualidade`

Comentários em português no formato `# --`, sem docstrings e sem comentários redundantes.

Commits: `b906fc4` · `8750922` Remoção de comentarios redundantes · `d9210d5`

### Frontend

#### FE-01 · Setup do projeto Vue 3 + Vite
`frontend` `infra`

SPA com Vue 3, Vite, Pinia, Vue Router e Axios, com layouts, guard de rota e estrutura de pastas.

Commits: `d335335` feat: scaffold base Vue 3 + Vite SPA structure

#### FE-02 · Login com sessão JWT
`frontend` `auth`

- [x] Tela de login com a marca PCPex
- [x] Sessão (nome, e-mail, perfil, token) persistida no `localStorage`
- [x] Axios envia o Bearer token e trata `401`
- [x] Redirecionamento pós-login (`?redirect=` ou dashboard)

Commits: `78b440c` test login page · `97c1005` feat: implement login flow with JWT session and global toasts · `2b161d5` (login real na API)

#### FE-03 · Notificações toast globais
`frontend` `ux`

A mensagem (`info`) de toda resposta da API vira um toast no canto superior direito, com 4 s de duração e clique para fechar. Requisições `silent` não mostram o toast de sucesso.

Commits: `97c1005` · `2b161d5`

#### FE-04 · Layout da aplicação (sidebar e header)
`frontend` `layout`

Shell com menu lateral de navegação e header com o usuário logado.

Commits: `0e8dca7` feat: add app shell with sidebar and header, redirect after login

#### FE-05 · Dashboard com componentes de relatório
`frontend` `dashboard`

Visão geral com gráficos de pizza (mensal e anual) e tabela de pedidos no formato de relatório. Como a API ainda não tem as rotas, os componentes mostram "Relatório não implementado" (ver **FE-21**).

Commits: `58f0995` pie charts · `7bbdb9c` orders table · `5526f5e` refactor: remove dashboard report mocks

#### FE-06 · Tabela genérica de relatórios
`frontend` `tabelas`

`ReportTableCard` + `useReportTable`, usados por todas as páginas de listagem.

- [x] Colunas formatadas pelo tipo do header da API (`fromApiTable`)
- [x] Paginação, botão de atualizar e slot de ações
- [x] Coluna opcional de ações por linha, com spinner em ações assíncronas
- [x] Ordenação clicando no cabeçalho (`asc → desc → nenhuma`), enviada como `order_by`
- [x] Números com até 4 casas decimais
- [x] Respostas antigas ignoradas (`useLatestRequest`)

Commits: `7bbdb9c` · `698065b` · `5ada7fe` · `53f90b1` · `bc73a5e`

#### FE-07 · Filtros configuráveis
`frontend` `tabelas`

Modal de filtros montado a partir de uma configuração JSON por página. Os valores viram query params com o nome da coluna; vários valores seguem separados por vírgula.

- [x] Correção do select remoto que repetia a busca do próprio rótulo em loop

Commits: `eefc1f0` · `2bc14f7` fix: stop remote select from re-searching its own selected label · `02247a3` refactor: share enumOptions

#### FE-08 · Formulários genéricos
`frontend` `formulários`

`FormDialog` + `FormField` montados a partir de uma configuração de campos, com validação e busca de opções no servidor.

- [x] Títulos longos quebram linha sem empurrar o botão de fechar

Commits: `eefc1f0` · `2bc14f7` · `d09d11c`

#### FE-09 · Modais de detalhes e de confirmação
`frontend` `ux`

- [x] `DetailsDialog` / `DetailsFields`: exibe um registro a partir de uma configuração de campos, com slot para conteúdo extra
- [x] `ConfirmDialog`: confirmação genérica com cor configurável

Commits: `505ebae` · `ca73c7c` · `3448373` · `12a6c9e`

#### FE-10 · Integração com a API PCP-Back
`frontend` `infra`

- [x] Proxy do Vite em `/api` para o backend
- [x] `docker-compose.yml` subindo backend e Postgres a partir de `./backend`
- [x] Remoção de todos os mocks
- [x] Login lendo nome, e-mail e perfil das claims do JWT

Commits: `2b161d5` feat: integrate with the PCP-Back API and remove mocks

#### FE-11 · Página de pedidos
`frontend` `pedidos`

- [x] Tabela de `GET /order/all` com filtros (número, produto, datas, prioridade, status) e ordenação
- [x] "Novo pedido": cliente e produto buscados na API; número gerado pelo backend
- [x] Ver detalhes (com o nome do cliente) e editar prioridade

Commits: `eefc1f0` · `2b161d5` · `3b90124` · `505ebae`

#### FE-12 · Página de produtos
`frontend` `produtos`

- [x] Tabela com a coluna ativo como chip Ativo/Inativo
- [x] Filtros por código e descrição
- [x] Detalhes do produto com a estrutura (materiais, quantidades, perda) logo abaixo

Commits: `698065b` · `ca73c7c` feat: products page with filters, details and structure

#### FE-13 · Página de ordens de produção
`frontend` `ordens de produção`

- [x] Tabela na ordem da fila, com filtros e ordenação, e "—" para ordens fora da fila
- [x] "Nova ordem" (número gerado pelo backend)
- [x] Ações por linha: detalhes, prioridade, subir/descer na fila, iniciar, registrar lote e cancelar, com modal de confirmação colorido; cada ação aparece só nos status em que o backend a permite

Commits: `698065b` · `3448373` feat: production orders page

#### FE-14 · Página de materiais e estoque
`frontend` `materiais` `estoque`

- [x] Tabela com filtros por código, descrição e tipo
- [x] Detalhes do material com o estoque
- [x] Entrada de estoque

Commits: `698065b` · `12a6c9e` feat: materials page with filters, details and stock entry

#### FE-15 · Página de importação
`frontend` `importação`

- [x] Um card por rota `POST /import/*`, na ordem exigida pelo backend, com chips "Requer" das dependências
- [x] Upload do JSON e resultado no próprio card: quantidade importada, ou a mensagem e cada erro de validação (`Item N › campo: msg`)
- [x] Avisos sobre importação tudo-ou-nada e ordem dos arquivos
- [x] Remoção de arquivos e composables não usados do template

Commits: `8bc2b31` feat: imports page

#### FE-16 · Cadastro de usuário
`frontend` `auth`

- [x] Botão "Criar conta" no login e página `/auth/register`
- [x] `POST /auth/signin`, já logando com o token devolvido e mantendo o `?redirect=`
- [x] Validação da senha com as mesmas regras e mensagens do backend
- [x] `AuthPanel` compartilhado entre login e cadastro

Commits: `11b5570` feat: register page · `b278d18` feat: validate the register password with the backend's rules

#### FE-17 · Calendário de pedidos e ordens de produção
`frontend` `calendário`

- [x] Calendário mensal com entrega dos pedidos e início previsto, fim previsto e conclusão das ordens (canceladas ficam de fora)
- [x] Seleção dos tipos de data exibidos, cada um com sua cor e legenda
- [x] Clique no dia abre o modal com os pedidos e ordens daquele dia
- [x] Componentes genéricos `ReportCalendarCard` e `CalendarDayDialog`

Commits: `94522bd` feat: calendar page with order and production order dates

#### FE-18 · Formatação com Prettier
`frontend` `qualidade`

Prettier configurado no estilo do projeto (sem ponto e vírgula, aspas simples, 100 colunas), com `npm run format` e `npm run format:check`.

Commits: `bec636e` chore: add Prettier and format the codebase

#### FE-19 · README do projeto
`frontend` `docs`

Setup (env, backend via Docker, dev server e proxy), scripts, estrutura, cliente da API, componentes genéricos e convenções, em português.

Commits: `04a292d` docs: project README · `f93cb83` docs: translate README to Portuguese

#### FE-20 · Documentação da estrutura e das páginas
`frontend` `docs`

`docs/ESTRUTURA.md` com a estrutura do código, o fluxo de navegação e a descrição de cada página, com capturas de tela.

Commits: `c0a3d95` · `4265348` · `af6e1d7`
