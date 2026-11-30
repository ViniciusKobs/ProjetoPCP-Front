# Estrutura do Frontend — PCPex

Este documento explica como o código do frontend está organizado, o que cada diretório e os
principais arquivos fazem, e detalha cada página da aplicação.

Para instalação, variáveis de ambiente e como rodar o projeto, veja o [README](../README.md).

> **Capturas de tela:** cada página tem um espaço reservado. Salve a imagem em
> `docs/screenshots/` com o nome indicado e descomente a linha `![...](...)` logo abaixo do
> espaço reservado (removendo a linha do aviso).

---

## Sumário

1. [Visão geral da arquitetura](#1-visão-geral-da-arquitetura)
2. [Arquivos da raiz](#2-arquivos-da-raiz)
3. [Diretórios de `src/`](#3-diretórios-de-src)
4. [Fluxo de navegação: do carregamento à página](#4-fluxo-de-navegação-do-carregamento-à-página)
5. [Fluxo de uma requisição](#5-fluxo-de-uma-requisição)
6. [Páginas](#6-páginas)

---

## 1. Visão geral da arquitetura

O frontend é uma SPA (_Single Page Application_) feita com **Vue 3 + Vite**, usando **Vuetify 4**
como biblioteca de componentes visuais. Ele consome a API
[ProjetoPCP-Back](https://github.com/PedroBaumhardt/ProjetoPCP-Back) (FastAPI + PostgreSQL).

| Camada           | Tecnologia        | Responsabilidade                                              |
| ---------------- | ----------------- | ------------------------------------------------------------- |
| Interface        | Vue 3 + Vuetify 4 | Páginas, componentes, tema e ícones (Material Design Icons)   |
| Navegação        | Vue Router        | Rotas, layouts e proteção das páginas que exigem login        |
| Estado global    | Pinia             | Sessão do usuário (auth) e notificações (toast)               |
| Comunicação      | Axios             | Chamadas à API, envio do token JWT e tratamento de erros      |
| Build / servidor | Vite              | Servidor de desenvolvimento, proxy `/api` e build de produção |

A ideia central é que **as páginas são, em grande parte, configuração**: cada página declara seus
filtros, campos de formulário e campos de detalhes em arquivos `.js` e reaproveita alguns
componentes genéricos (tabela, modais de formulário, de detalhes e de confirmação).

Outra regra importante: **o frontend só implementa o que o backend oferece**. Não existem botões
ou páginas para rotas que a API não tem (por exemplo, não há "excluir pedido", porque não existe
`DELETE /order/{id}`).

---

## 2. Arquivos da raiz

| Arquivo / pasta         | Função                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------- |
| `index.html`            | HTML base da SPA; o Vue é montado na `<div id="app">`                                             |
| `vite.config.js`        | Configuração do Vite: plugin do Vue e proxy que encaminha `/api/*` para o backend (`BACKEND_URL`) |
| `package.json`          | Dependências e scripts (`dev`, `build`, `preview`, `format`, `format:check`)                      |
| `.env` / `.env.example` | Variáveis de ambiente (`VITE_API_URL`, `VITE_APP_TITLE`, `VITE_CLIENT_NAME`, `BACKEND_URL`...)    |
| `docker-compose.yml`    | Sobe o backend (clonado em `./backend`) e o banco PostgreSQL para desenvolvimento local           |
| `.prettierrc.json`      | Regras de formatação do código (Prettier)                                                         |
| `public/`               | Arquivos estáticos servidos como estão (ícone, etc.)                                              |
| `backend/`              | Clone local do repositório do backend — **ignorado pelo git**, não faz parte deste repositório    |
| `dist/`                 | Saída do `npm run build` (gerado, não versionado)                                                 |

---

## 3. Diretórios de `src/`

```
src/
├── main.js          Ponto de entrada: cria o app, registra Pinia, Router e Vuetify (com o tema)
├── App.vue          Componente raiz; só renderiza a rota atual (<RouterView />)
├── assets/          Estilos globais (styles/main.css)
├── components/      Componentes reutilizáveis
├── composables/     Lógica reativa reutilizável (hooks)
├── constants/       Constantes e enums (rótulos e cores)
├── layouts/         "Moldura" das páginas (com ou sem barra lateral)
├── middleware/      Guard de autenticação das rotas
├── pages/           Uma pasta por página
├── router/          Configuração do Vue Router
├── services/        Comunicação com a API (um service por recurso)
├── stores/          Stores do Pinia (estado global)
└── utils/           Funções utilitárias
```

### 3.1 `main.js` e `App.vue`

- **`main.js`** cria a aplicação Vue, registra o **Pinia**, o **Router** e o **Vuetify**, e define
  o tema de cores (primária verde-água `#14B8A6`, fundo `#F5F7FA`, cores de sucesso, aviso, erro e
  informação).
- **`App.vue`** apenas renderiza o `<RouterView />`; quem define a moldura de cada página são os
  layouts.

### 3.2 `layouts/`

| Arquivo             | Função                                                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `DefaultLayout.vue` | Moldura de todas as páginas após o login: barra lateral (`AppSidebar`), barra superior (`AppHeader`), conteúdo e toasts |
| `AuthLayout.vue`    | Moldura das páginas de autenticação (login, cadastro): só o conteúdo e os toasts                                        |

### 3.3 `router/`

| Arquivo              | Função                                                                                                                     |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `index.js`           | Junta as rotas, define qual layout cada grupo usa, a rota 404 e registra o guard de autenticação                           |
| `routes/*.routes.js` | Um arquivo por página (`auth`, `dashboard`, `orders`, `products`, `production-orders`, `materials`, `calendar`, `imports`) |

As rotas dentro do `DefaultLayout` têm `meta: { requiresAuth: true }`; as de autenticação têm
`meta: { guestOnly: true }`. A rota `/` redireciona para `/dashboard`.

### 3.4 `middleware/`

- **`auth.guard.js`** roda antes de cada navegação:
  - usuário **não logado** tentando acessar página protegida → vai para o login (guardando a rota
    original em `?redirect=` para voltar depois);
  - usuário **logado** tentando acessar login/cadastro → vai para a Visão geral;
  - suporta restrição opcional por perfil (`meta.roles`).

### 3.5 `services/`

Um arquivo por recurso do backend. **Toda chamada HTTP passa por `api.js`.**

| Arquivo                        | Rotas do backend que usa                                                                          |
| ------------------------------ | ------------------------------------------------------------------------------------------------- |
| `api.js`                       | Instância compartilhada do Axios (ver [seção 5](#5-fluxo-de-uma-requisição))                      |
| `auth.service.js`              | `POST /auth/login`, `POST /auth/signin`                                                           |
| `orders.service.js`            | `/order/all`, `/order/{id}`, `POST /order/`, `PUT /order/{id}/priority`                           |
| `production-orders.service.js` | `/production-order/*`: listagem, criação, prioridade, sequência, iniciar, produzir lote, cancelar |
| `products.service.js`          | `/product/all`, `/product/{id}`, `/product/{id}/structure`, busca de produtos                     |
| `materials.service.js`         | `/material/all`, `/material/{id}`, `/material/{id}/stock`, entrada de estoque                     |
| `clients.service.js`           | Busca e consulta de clientes (usado no formulário de pedido)                                      |
| `imports.service.js`           | `POST /import/*` (upload dos arquivos JSON)                                                       |

### 3.6 `stores/` (Pinia)

| Arquivo          | Função                                                                                             |
| ---------------- | -------------------------------------------------------------------------------------------------- |
| `auth.store.js`  | Sessão do usuário: token JWT, dados do usuário, `isAuthenticated`, perfis; salva no `localStorage` |
| `toast.store.js` | Fila de notificações (toasts) de sucesso, aviso e erro exibidas pelo `AppToast`                    |

### 3.7 `components/`

| Pasta / arquivo                           | Função                                                                                                                                                                |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AppToast.vue`                            | Exibe as notificações do `toast.store` no canto da tela                                                                                                               |
| **`layout/`**                             |                                                                                                                                                                       |
| `AppSidebar.vue`                          | Barra lateral com logo, nome do cliente e itens de navegação (de `constants/navigation.js`)                                                                           |
| `AppHeader.vue`                           | Barra superior com notificações e menu do usuário (opção **Sair**)                                                                                                    |
| `PageHeader.vue`                          | Título e descrição no topo de cada página                                                                                                                             |
| `AuthPanel.vue`                           | Layout em duas colunas das telas de login/cadastro (marca à esquerda, formulário à direita)                                                                           |
| **`reports/`**                            |                                                                                                                                                                       |
| `ReportTableCard.vue`                     | **Tabela genérica** usada em quase todas as páginas: colunas vindas do backend, paginação, ordenação pelo cabeçalho, chips de enum, coluna "Ações" e botão de filtros |
| `ReportFiltersDialog.vue`                 | Modal de filtros da tabela/calendário, montado a partir de uma lista de campos                                                                                        |
| `ReportCalendarCard.vue`                  | Calendário mensal genérico (contraparte do `ReportTableCard`), com navegação de mês e legenda                                                                         |
| `ReportPieChart.vue`                      | Gráfico de pizza a partir do formato de relatório                                                                                                                     |
| `TableCreateButton.vue`                   | Botão "Novo ..." exibido na barra da tabela                                                                                                                           |
| **`dialogs/`**                            |                                                                                                                                                                       |
| `DetailsDialog.vue` / `DetailsFields.vue` | Modal genérico de **visualização** de um registro, a partir de uma lista de campos                                                                                    |
| `ConfirmDialog.vue`                       | Modal genérico de **confirmação** de ações                                                                                                                            |
| `CalendarDayDialog.vue`                   | Modal com o que acontece em um dia do calendário                                                                                                                      |
| **`forms/`**                              |                                                                                                                                                                       |
| `FormDialog.vue`                          | Modal genérico de **criação/edição**, gerado a partir de uma lista de campos                                                                                          |
| `FormField.vue`                           | Renderiza um campo (texto, número, data, select com busca no backend...)                                                                                              |
| **`charts/`** e **`dashboard/`**          | `PieChart`, `ChartLegend` e `DistributionCard` (cartões de gráfico da Visão geral)                                                                                    |

### 3.8 `composables/`

| Arquivo               | Função                                                                                                     |
| --------------------- | ---------------------------------------------------------------------------------------------------------- |
| `useReportTable.js`   | Estado de uma tabela: página, filtros aplicados, ordenação, carregamento e recarga                         |
| `useLatestRequest.js` | Executa uma requisição e ignora respostas antigas (evita que uma resposta lenta sobrescreva uma mais nova) |

### 3.9 `constants/`

| Arquivo                | Conteúdo                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------- |
| `index.js`             | Constantes gerais (ex.: `INFO_TYPE` do envelope de resposta da API)                               |
| `navigation.js`        | Itens da barra lateral (título, ícone e rota)                                                     |
| `auth.js`              | Perfis de usuário                                                                                 |
| `orders.js`            | Status do pedido (Pendente, Em produção, Atendido, Cancelado) e prioridades (Baixa, Normal, Alta) |
| `production-orders.js` | Status da OP (Liberada, Em produção, Concluída, Cancelada) e quais ações cada status permite      |
| `materials.js`         | Tipos de material (Matéria-prima, Componente, Embalagem)                                          |
| `products.js`          | Situação do produto (Ativo / Inativo)                                                             |
| `imports.js`           | Tipos de importação, arquivo esperado e ordem de dependência                                      |

Cada enum mapeia o valor enviado pelo backend para um **rótulo** e uma **cor** de chip.

### 3.10 `utils/`

| Arquivo         | Função                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------ |
| `reports.js`    | Converte a tabela do backend (header + valores por coluna) para o formato usado pelos componentes; formata valores |
| `fields.js`     | Formato dos campos de formulário/filtro (tipo, obrigatório, mínimo, opções...)                                     |
| `filters.js`    | Converte os filtros preenchidos em parâmetros de query; conta filtros ativos                                       |
| `ordering.js`   | Monta o parâmetro de ordenação das tabelas                                                                         |
| `dates.js`      | Datas: hoje no formato da API, grade do mês, nomes de meses e dias da semana                                       |
| `formatters.js` | Formatação de números, datas e valores para exibição                                                               |
| `validators.js` | Validações (obrigatório, e-mail, regras de senha iguais às do backend)                                             |
| `jwt.js`        | Leitura do conteúdo do token JWT (expiração, usuário)                                                              |
| `redirect.js`   | Define para onde ir depois do login (respeitando o `?redirect=`)                                                   |

### 3.11 `pages/`

Cada página tem sua pasta, com o componente principal e, quando necessário, arquivos de
configuração:

| Arquivo          | Conteúdo                                                                        |
| ---------------- | ------------------------------------------------------------------------------- |
| `XxxPage.vue`    | Componente da página: monta a tabela, os modais e as ações                      |
| `xxx.filters.js` | Campos do modal **Filtros** (cada `key` vira um parâmetro de query)             |
| `xxx.form.js`    | Campos dos modais de **criação/edição** (cada `key` vai no corpo da requisição) |
| `xxx.details.js` | Campos do modal **Ver detalhes**                                                |

As páginas são descritas em detalhe na [seção 6](#6-páginas).

---

## 4. Fluxo de navegação: do carregamento à página

Esta seção acompanha o caminho que a aplicação percorre desde que o navegador abre a URL até a
página aparecer na tela, e o que acontece ao navegar de uma página para outra.

### 4.1 Inicialização da aplicação

1. O navegador carrega o `index.html`, que contém apenas uma `<div id="app">` vazia e o script
   `src/main.js`.
2. O **`main.js`** cria a aplicação Vue a partir do **`App.vue`**, registra o Pinia (estado
   global), o Vue Router (rotas) e o Vuetify (componentes visuais e tema), e monta tudo na
   `<div id="app">`.
3. O **`App.vue`** não tem conteúdo próprio: ele contém só um `<RouterView />`, um "espaço
   reservado" que o Vue Router preenche com o componente correspondente à URL atual.

### 4.2 Resolução da rota

Antes de renderizar qualquer coisa, o Vue Router compara a URL com as rotas de
`src/router/index.js`, que estão organizadas em três grupos:

```
/                      → redireciona para /dashboard
/auth/*                → AuthLayout   → LoginPage, RegisterPage, ...
/ (rotas protegidas)   → DefaultLayout → DashboardPage, OrdersPage, ProductsPage, ...
/qualquer-outra-coisa  → NotFound
```

Cada grupo define um **layout** (o componente "pai") e as **páginas** (componentes "filhos"). Por
exemplo, a URL `/orders` corresponde ao layout `DefaultLayout` com a página `OrdersPage` como
filha.

Em seguida, o **guard de autenticação** (`middleware/auth.guard.js`) é executado:

- se a rota exige login e o usuário não tem sessão salva, a navegação é desviada para
  `/auth/login?redirect=/orders`; depois do login, o usuário volta para `/orders`;
- se o usuário já está logado e tenta abrir o login ou o cadastro, vai para a Visão geral;
- caso contrário, a navegação segue normalmente.

### 4.3 Layout e página: dois níveis de `RouterView`

A renderização acontece em dois níveis, cada um com o seu `<RouterView />`:

```
App.vue
└── <RouterView />                  ← 1º nível: recebe o layout
    └── DefaultLayout.vue
        ├── AppSidebar              (barra lateral, fixa)
        ├── AppHeader               (barra superior, fixa)
        ├── <v-main>
        │   └── <RouterView />      ← 2º nível: recebe a página
        │       └── OrdersPage.vue
        └── AppToast                (notificações, fixo)
```

1. O `RouterView` do **`App.vue`** recebe o layout da rota: o `DefaultLayout`.
2. O `DefaultLayout` desenha a moldura comum: barra lateral, barra superior e área de
   notificações.
3. Na área de conteúdo (`<v-main>`), o `DefaultLayout` tem o seu próprio `<RouterView />`, que
   recebe a página da rota: o `OrdersPage`.
4. Ao ser criada, a página monta a tabela; o `useReportTable` faz a primeira requisição ao backend
   e a tabela é preenchida quando os dados chegam (ver [seção 5](#5-fluxo-de-uma-requisição)).

Ou seja, **todas as páginas do sistema compartilham o mesmo layout**; o que muda de uma página
para outra é apenas o conteúdo da área central. As páginas de autenticação seguem a mesma lógica
com o `AuthLayout`, que não tem barra lateral nem barra superior.

As páginas são carregadas sob demanda (`component: () => import(...)` nos arquivos de rotas): o
código de cada página só é baixado na primeira vez que ela é aberta.

### 4.4 Navegando para outra página

Suponha que o usuário está em **Pedidos** e clica em **Produtos** na barra lateral:

1. Cada item da barra lateral (`AppSidebar`, a partir de `constants/navigation.js`) é um link do
   router com `to: '/products'`. O clique **não recarrega a página no navegador**: ele só pede ao
   Vue Router para trocar a rota atual.
2. O router atualiza a URL para `/products` e executa novamente o guard de autenticação.
3. O router percebe que a nova rota está no **mesmo layout** (`DefaultLayout`). Por isso o layout,
   a barra lateral e a barra superior **continuam na tela, sem serem recriados**.
4. Só o `<RouterView />` da área de conteúdo é atualizado: o `OrdersPage` é removido e o
   `ProductsPage` é criado no lugar.
5. O `ProductsPage` faz a sua própria requisição ao backend e preenche a sua tabela.
6. A barra lateral destaca automaticamente o item **Produtos**, porque ele corresponde à rota
   ativa.

O mesmo acontece com qualquer outra mudança de rota: links da barra lateral, o botão **Voltar**
do navegador ou um redirecionamento feito pelo código (por exemplo, `router.replace(...)` após o
login).

### 4.5 Saindo do sistema

Ao clicar em **Sair** no menu do usuário (`AppHeader`), a sessão é apagada do `auth.store` (e do
`localStorage`) e o router navega para `/auth/login`. Como essa rota pertence a outro grupo, o
`RouterView` do `App.vue` troca o `DefaultLayout` pelo `AuthLayout`, e a barra lateral e a barra
superior deixam de aparecer. O mesmo acontece automaticamente se o backend responder `401`
(sessão expirada).

---

## 5. Fluxo de uma requisição

```
Página (ex.: OrdersPage.vue)
   │  chama
   ▼
Service (orders.service.js)
   │  usa
   ▼
api.js (Axios) ── adiciona o token JWT ──► /api/order/all
   │                                          │ proxy do Vite (remove /api)
   │                                          ▼
   │                                    Backend (FastAPI) :8000
   ▼
Resposta { data, info: { message, type }, error }
   ├─ info.message vira um toast (sucesso / aviso / erro)
   ├─ 401 → limpa a sessão e volta para o login
   └─ data volta para a página
```

- O navegador só chama `/api/*` na própria origem; o Vite encaminha para o backend (o backend não
  tem CORS).
- Toda resposta do backend usa o mesmo envelope `{ data?, info: { message, type }, error }`, em
  que `info.type` é `1` sucesso, `2` aviso e `3` erro.
- Requisições com `skipAuth: true` não enviam o token (login e cadastro); com `silent: true` não
  mostram toast em caso de sucesso (erros sempre aparecem).

---

## 6. Páginas

Todas as páginas após o login usam o `DefaultLayout`: barra lateral à esquerda com os itens de
navegação, barra superior com o menu do usuário (**Sair**) e o conteúdo da página ao centro.

As páginas de listagem seguem o mesmo padrão:

- **Tabela** (`ReportTableCard`) com as colunas enviadas pelo backend, paginação e, quando
  suportado, ordenação clicando no cabeçalho.
- **Filtros**: botão que abre um modal; o número de filtros ativos aparece no botão.
- **Atualizar**: recarrega a tabela.
- **Coluna "Ações"**: ícones por linha (ver detalhes, editar, etc.); ações que não se aplicam ao
  status da linha ficam ocultas.

### Elementos comuns

**Modal de filtros** (`ReportFiltersDialog`): aberto pelo botão **Filtros** das tabelas. Os campos
vêm do arquivo `*.filters.js` de cada página (texto, data, seleção simples ou múltipla, seleção
com busca no backend). Ao aplicar, cada filtro preenchido vira um parâmetro de query na requisição
da tabela, e o botão passa a mostrar quantos filtros estão ativos. **Limpar** remove todos.

> 📷 **Captura de tela — modal de filtros:** `docs/screenshots/filtros.png`

<!-- ![Modal de filtros](screenshots/filtros.png) -->

**Notificações (toasts)** (`AppToast` + `toast.store`): mensagens que aparecem no canto da tela e
somem sozinhas. A maioria vem do próprio backend: o `api.js` exibe o `info.message` de cada
resposta, com a cor conforme o tipo (verde para sucesso, laranja para aviso, vermelho para erro).
Por exemplo, "Pedido criado com sucesso" ou a mensagem de erro de uma validação.

> 📷 **Captura de tela — notificação:** `docs/screenshots/toast.png`

<!-- ![Notificação](screenshots/toast.png) -->

---

### 6.1 Login — `/auth/login`

**Arquivo:** `pages/auth/LoginPage.vue`

Tela de entrada no sistema, em duas colunas: marca do produto à esquerda (oculta em telas
pequenas) e formulário à direita.

- Campos **E-mail** e **Senha** (com botão para mostrar/ocultar a senha), validados ao enviar.
- **Entrar** chama `POST /auth/login`; o token e os dados do usuário são salvos no `localStorage`
  e o usuário é levado à página que tentou acessar (ou à Visão geral).
- **Criar conta** leva à página de cadastro.
- **Esqueceu a senha?** mostra um aviso de "em desenvolvimento" (o backend ainda não tem
  recuperação de senha).

> 📷 **Captura de tela:** `docs/screenshots/login.png`

<!-- ![Login](screenshots/login.png) -->

---

### 6.2 Cadastro — `/auth/register`

**Arquivo:** `pages/auth/RegisterPage.vue`

Criação de uma nova conta.

- Campos **E-mail**, **Senha** e **Confirmar senha**.
- A senha é validada com as **mesmas regras do backend**: mínimo de caracteres, letra maiúscula,
  letra minúscula, número e caractere especial. A confirmação deve ser igual à senha.
- **Criar conta** chama `POST /auth/signin`; como o backend já devolve o token, o usuário entra
  logado automaticamente.
- **Entrar** volta para o login.

> 📷 **Captura de tela:** `docs/screenshots/cadastro.png`

<!-- ![Cadastro](screenshots/cadastro.png) -->

---

### 6.3 Visão geral — `/dashboard`

**Arquivo:** `pages/dashboard/DashboardPage.vue`

Página inicial após o login.

- Dois cartões de gráfico de pizza (**Mês** e **Ano**) de distribuição de gastos e vendas.
- Uma tabela de pedidos.
- **Situação atual:** o backend ainda não tem rotas de relatório, então os gráficos e a tabela
  aparecem vazios ("Relatório não implementado"). Quando as rotas existirem, basta criar o service
  e alimentar os componentes.

> 📷 **Captura de tela:** `docs/screenshots/visao-geral.png`

<!-- ![Visão geral](screenshots/visao-geral.png) -->

---

### 6.4 Pedidos — `/orders`

**Arquivos:** `pages/orders/OrdersPage.vue`, `orders.filters.js`, `orders.form.js`,
`orders.details.js`

Gerenciamento dos pedidos de venda.

- **Tabela** (`GET /order/all`) com número, cliente, produto, quantidade, datas, prioridade e
  status (chips coloridos), com ordenação pelo cabeçalho.
- **Filtros:** número do pedido, produto (busca no backend), data do pedido, data de entrega,
  prioridade e status (estes dois com múltipla escolha).
- **Novo pedido** (`POST /order/`): cliente e produto (selects com busca), quantidade,
  prioridade, data do pedido (padrão: hoje), data de entrega e observação. O número do pedido
  (`PED-xxxx`) é gerado pelo backend, que também cria automaticamente a ordem de produção do
  pedido.
- **Ações por linha:**
  - **Ver detalhes** (`GET /order/{id}`): mostra os dados do pedido e o nome do cliente.
  - **Editar** (`PUT /order/{id}/priority`): o backend só permite alterar a **prioridade**.

> 📷 **Captura de tela — listagem:** `docs/screenshots/pedidos.png`

<!-- ![Pedidos](screenshots/pedidos.png) -->

> 📷 **Captura de tela — modal "Novo pedido":** `docs/screenshots/pedidos-novo.png`

<!-- ![Novo pedido](screenshots/pedidos-novo.png) -->

---

### 6.5 Produtos — `/products`

**Arquivos:** `pages/products/ProductsPage.vue`, `products.filters.js`, `products.details.js`

Consulta do catálogo de produtos. Os produtos são criados pela página **Importação**, então não há
formulário de criação nem de edição.

- **Tabela** (`GET /product/all`) com código, descrição, unidade, lote mínimo e situação
  (Ativo/Inativo).
- **Filtros:** código e descrição (contém o texto, sem diferenciar maiúsculas).
- **Ver detalhes** (`GET /product/{id}`): dados do produto e, logo abaixo, a **estrutura do
  produto** (`GET /product/{id}/structure`) — a tabela de materiais que o compõem.

> 📷 **Captura de tela — listagem:** `docs/screenshots/produtos.png`

<!-- ![Produtos](screenshots/produtos.png) -->

> 📷 **Captura de tela — detalhes com estrutura:** `docs/screenshots/produtos-detalhes.png`

<!-- ![Detalhes do produto](screenshots/produtos-detalhes.png) -->

---

### 6.6 Ordens de Produção — `/production-orders`

**Arquivos:** `pages/production-orders/ProductionOrdersPage.vue`, `production-orders.filters.js`,
`production-orders.form.js`, `production-orders.details.js`

Acompanhamento da fila de produção. É a página com mais ações.

- **Tabela** (`GET /production-order/all`) com número, pedido, produto, **sequência na fila**,
  prioridade, quantidades planejada e produzida, datas previstas e status. Por padrão vem
  ordenada pela fila. OPs concluídas ou canceladas estão fora da fila e mostram "—" na sequência.
- **Filtros:** número da ordem, número do pedido, produto, início previsto, fim previsto,
  prioridade e status.
- **Nova ordem** (`POST /production-order/`): produto, quantidade, prioridade e observação. O
  número (`OP-xxxx`) é gerado pelo backend; a OP entra no fim da fila como **Liberada**, com as
  datas previstas calculadas pela fila.
- **Ações por linha** (aparecem conforme o status):

  | Ação                     | Ícone   | Quando aparece               | O que faz                                  |
  | ------------------------ | ------- | ---------------------------- | ------------------------------------------ |
  | Ver detalhes             | olho    | Sempre                       | Mostra todos os dados da OP                |
  | Editar                   | lápis   | Sempre                       | Altera a prioridade                        |
  | Antecipar na fila        | ↑       | Liberada, e não é a primeira | Troca de posição com a OP anterior         |
  | Adiar na fila            | ↓       | Liberada                     | Troca de posição com a OP seguinte         |
  | Iniciar produção         | ▶       | Liberada                     | Reserva no estoque os materiais da OP      |
  | Registrar lote produzido | caixa + | Em produção                  | Consome do estoque os materiais de um lote |
  | Cancelar ordem           | ⊗       | Liberada ou Em produção      | Tira a OP da fila (não pode ser retomada)  |

  Iniciar, registrar lote e cancelar pedem **confirmação** em um modal que explica o efeito no
  estoque.

> 📷 **Captura de tela — listagem:** `docs/screenshots/ordens-producao.png`

<!-- ![Ordens de Produção](screenshots/ordens-producao.png) -->

> 📷 **Captura de tela — confirmação de ação:** `docs/screenshots/ordens-producao-confirmar.png`

<!-- ![Confirmar ação](screenshots/ordens-producao-confirmar.png) -->

---

### 6.7 Materiais e Estoque — `/materials`

**Arquivos:** `pages/materials/MaterialsPage.vue`, `materials.filters.js`, `materials.form.js`,
`materials.details.js`

Consulta dos materiais e controle do estoque. Os materiais são criados pela página **Importação**.

- **Tabela** (`GET /material/all`) com código, descrição, tipo (Matéria-prima, Componente,
  Embalagem), unidade e prazo de reposição, com ordenação pelo cabeçalho.
- **Filtros:** código, descrição e tipo (múltipla escolha).
- **Ações por linha:**
  - **Ver detalhes** (`GET /material/{id}` + `GET /material/{id}/stock`): dados do material e
    uma seção **Estoque** com quantidade disponível, reservada, **livre** (disponível − reservada),
    estoque mínimo e data de atualização, todas com a unidade do material.
  - **Dar entrada no estoque** (`PUT /material/{id}/stock/add/{quantidade}`): informa uma
    quantidade inteira (mínimo 1) a ser somada ao estoque.

> 📷 **Captura de tela — listagem:** `docs/screenshots/materiais.png`

<!-- ![Materiais e Estoque](screenshots/materiais.png) -->

> 📷 **Captura de tela — detalhes com estoque:** `docs/screenshots/materiais-detalhes.png`

<!-- ![Detalhes do material](screenshots/materiais-detalhes.png) -->

---

### 6.8 Calendário — `/calendar`

**Arquivos:** `pages/calendar/CalendarPage.vue`, `calendar.dates.js`

Visão mensal das datas importantes de pedidos e ordens de produção.

- Carrega uma vez os pedidos e as OPs (`GET /order/all` e `GET /production-order/all`); trocar de
  mês não faz novas requisições.
- **Tipos de data** (cada um com uma cor):

  | Tipo                  | Origem                       | Cor      |
  | --------------------- | ---------------------------- | -------- |
  | Entrega de pedido     | `data_entrega` do pedido     | Vermelho |
  | Início previsto de OP | `data_inicio_prevista` da OP | Azul     |
  | Fim previsto de OP    | `data_fim_prevista` da OP    | Laranja  |
  | Conclusão de OP       | `data_conclusao` da OP       | Verde    |

- O seletor **Tipos de data** escolhe quais tipos aparecem (todos por padrão). Registros
  cancelados não aparecem.
- Cada dia mostra a contagem por tipo (ex.: "2 entregas", "1 início").
- **Clicar em um dia** abre um modal com os pedidos e OPs daquele dia, agrupados por tipo, com
  produto, quantidade, pedido relacionado e status.

> 📷 **Captura de tela — calendário:** `docs/screenshots/calendario.png`

<!-- ![Calendário](screenshots/calendario.png) -->

> 📷 **Captura de tela — modal do dia:** `docs/screenshots/calendario-dia.png`

<!-- ![Dia do calendário](screenshots/calendario-dia.png) -->

---

### 6.9 Importação — `/imports`

**Arquivo:** `pages/imports/ImportsPage.vue` (tipos em `constants/imports.js`)

Carga inicial dos dados do sistema a partir de arquivos JSON (`POST /import/*`). É por aqui que
recursos, materiais, produtos, estoque, pedidos e OPs entram no sistema.

- Um cartão por tipo, **numerado na ordem em que deve ser importado**, com o nome do arquivo
  esperado, uma descrição e os tipos dos quais depende ("Requer"):

  | #   | Tipo                  | Arquivo                   | Requer              |
  | --- | --------------------- | ------------------------- | ------------------- |
  | 1   | Recursos              | `recursos.json`           | —                   |
  | 2   | Materiais             | `materiais.json`          | —                   |
  | 3   | Produtos              | `produtos.json`           | Recursos            |
  | 4   | Estrutura de produtos | `estrutura_produtos.json` | Produtos, Materiais |
  | 5   | Estoque               | `estoque.json`            | Materiais           |
  | 6   | Pedidos               | `pedidos.json`            | Produtos            |
  | 7   | Ordens de produção    | `ordens_producao.json`    | Produtos, Pedidos   |

- Cada importação é **tudo ou nada**: se algum item tiver erro, nada é salvo. A importação só
  cria registros, então códigos já existentes são recusados.
- Após importar, o cartão mostra quantos registros foram criados ou a lista de erros
  (ex.: "Item 3 › codigo: campo obrigatório").
- Arquivos de exemplo ficam em `backend/seeds/`.

> 📷 **Captura de tela:** `docs/screenshots/importacao.png`

<!-- ![Importação](screenshots/importacao.png) -->

---

### 6.10 Páginas ainda não implementadas

| Página                | Rota                      | Situação                                                    |
| --------------------- | ------------------------- | ----------------------------------------------------------- |
| Esqueci a senha       | `/auth/forgot-password`   | Apenas a estrutura; aguarda recuperação de senha no backend |
| Redefinir senha       | `/auth/reset-password`    | Apenas a estrutura; aguarda recuperação de senha no backend |
| Página não encontrada | qualquer rota inexistente | Apenas a estrutura (exibe "NotFound")                       |
