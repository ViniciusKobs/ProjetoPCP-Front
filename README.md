# PCPex — Frontend

Aplicação web de **PCP (Planejamento e Controle da Produção)** para um cliente da indústria. É o
frontend da API [ProjetoPCP-Back](https://github.com/PedroBaumhardt/ProjetoPCP-Back) (FastAPI +
PostgreSQL), que é o repositório principal. Este repositório deve ser clonado dentro do backend
como `frontend/`.

A interface é em português; o código, os comentários e as mensagens de commit são em inglês.

## Funcionalidades

| Página                  | Rota                 | O que faz                                                                                                                                         |
| ----------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Login**               | `/auth/login`        | Login com JWT (`POST /auth/login`); a sessão fica salva no `localStorage`                                                                         |
| **Cadastro**            | `/auth/register`     | Criação de conta (`POST /auth/signin`); o usuário já entra logado                                                                                 |
| **Visão geral**         | `/dashboard`         | Gráficos e tabela vazios, aguardando rotas de relatório no backend                                                                                |
| **Pedidos**             | `/orders`            | Pedidos de venda: listagem, filtros, detalhes, novo pedido e prioridade                                                                           |
| **Produtos**            | `/products`          | Produtos: listagem, filtros, detalhes e estrutura do produto (materiais)                                                                          |
| **Ordens de Produção**  | `/production-orders` | Fila de produção: nova ordem, prioridade, posição na fila, iniciar / registrar lote / cancelar                                                    |
| **Materiais e Estoque** | `/materials`         | Materiais: listagem, filtros, detalhes com estoque e entrada de estoque                                                                           |
| **Calendário**          | `/calendar`          | Entregas de pedidos e início, fim e conclusão das OPs num calendário mensal, com seleção dos tipos de data e modal com o que acontece em cada dia |
| **Importação**          | `/imports`           | Upload dos arquivos JSON de importação (`POST /import/*`), na ordem exigida pelo backend                                                          |

O frontend só implementa o que o backend oferece: não há botões nem páginas para rotas que a API não
tem.

## Tecnologias

- [Vue 3](https://vuejs.org/) (`<script setup>`) + [Vite](https://vite.dev/)
- [Vuetify 4](https://vuetifyjs.com/) com [Material Design Icons](https://pictogrammers.com/library/mdi/)
- [Vue Router](https://router.vuejs.org/), [Pinia](https://pinia.vuejs.org/), [VueUse](https://vueuse.org/)
- [Axios](https://axios-http.com/) para a API
- [Prettier](https://prettier.io/) para formatação

## Como rodar

O backend é o repositório principal. O frontend deve ser clonado dentro dele como `frontend/` e
executado a partir de lá.

### Docker (recomendado)

Siga as instruções em [PCP-Back](https://github.com/PedroBaumhardt/ProjetoPCP-Back) — o
`docker compose` do backend sobe o banco, a API e o frontend juntos com um único comando.

### Local (desenvolvimento)

#### Requisitos

- Node.js 20.19+ ou 22.12+ (exigido pelo Vite)
- Backend rodando em `http://localhost:8000` (veja o README do backend)

#### 1. Variáveis de ambiente

```bash
cp .env.example .env
```

| Variável           | Descrição                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| `VITE_API_URL`     | URL base chamada pela aplicação. Mantenha `/api` em desenvolvimento (passa pelo proxy do Vite)         |
| `VITE_APP_TITLE`   | Título da aplicação                                                                                    |
| `VITE_APP_VERSION` | Versão da aplicação                                                                                    |
| `VITE_CLIENT_NAME` | Nome da empresa cliente, exibido abaixo do logo na barra lateral                                       |
| `BACKEND_URL`      | Só no servidor de desenvolvimento: para onde o proxy encaminha `/api` (padrão `http://localhost:8000`) |

#### 2. Instalar e rodar

```bash
npm install
npm run dev    # http://localhost:5173
```

O navegador só chama `/api/*` na própria origem da aplicação; o Vite encaminha para `BACKEND_URL`
removendo o prefixo `/api`. O backend não tem suporte a CORS, então não deve ser chamado de outra
origem.

Para ter dados, crie um usuário com `POST /auth/signin` (pela collection do Postman em
`../FastAPI_PCP.postman_collection.json`), faça login e envie os arquivos de exemplo de
`../seeds/` na página **Importação**, na ordem mostrada lá.

## Scripts

| Comando                | Descrição                                  |
| ---------------------- | ------------------------------------------ |
| `npm run dev`          | Servidor de desenvolvimento com hot reload |
| `npm run build`        | Build de produção em `dist/`               |
| `npm run preview`      | Serve o build de produção localmente       |
| `npm run format`       | Formata todo o projeto (Prettier)          |
| `npm run format:check` | Verifica a formatação sem alterar arquivos |

## Estrutura do projeto

Para uma explicação detalhada de cada diretório, do fluxo de navegação e de cada página (com
capturas de tela), veja [docs/ESTRUTURA.md](docs/ESTRUTURA.md).

```
src/
├── components/     Componentes reutilizáveis (layout, diálogos, formulários, tabelas/gráficos de relatório)
├── composables/    useReportTable (estado das tabelas), useLatestRequest (ignora respostas antigas)
├── constants/      Constantes gerais (index.js) e enums de cada funcionalidade (rótulos + cores)
├── layouts/        DefaultLayout (barra lateral + cabeçalho) e AuthLayout
├── middleware/     Guard de autenticação das rotas
├── pages/          Uma pasta por página: Page.vue + seus *.filters.js, *.details.js, *.form.js
├── router/         Configuração do router e um arquivo de rotas por página
├── services/       Um service por recurso do backend; todas as chamadas passam por services/api.js
├── stores/         Stores do Pinia: auth (sessão) e toast (notificações)
└── utils/          Formato de relatório, campos de formulário/filtro, datas, formatadores, validadores, JWT
```

## Como funciona

### Cliente da API

[`src/services/api.js`](src/services/api.js) é a instância compartilhada do Axios:

- envia o JWT em toda requisição (exceto nas marcadas com `skipAuth: true`);
- mostra a mensagem `info` de toda resposta como toast (`silent: true` omite em caso de sucesso;
  erros sempre aparecem);
- em caso de `401`, limpa a sessão e leva o usuário para o login.

Toda resposta do backend usa o mesmo envelope: `{ data?, info: { message, type }, error }`, em que
`info.type` é `1` sucesso, `2` aviso, `3` erro (`INFO_TYPE` em `src/constants`).

### Tabelas, filtros e formulários

As páginas são, em grande parte, configuração sobre alguns componentes genéricos:

- **`ReportTableCard`** renderiza o formato de tabela do backend (colunas descritas por um `header`,
  valores por coluna; veja [`src/utils/reports.js`](src/utils/reports.js)), com paginação,
  ordenação pelo cabeçalho, ações por linha e um modal de filtros. **`useReportTable`** guarda o
  estado da tabela.
- **Filtros** (`*.filters.js`) e **formulários** (`*.form.js`) são listas de campos no formato
  descrito em [`src/utils/fields.js`](src/utils/fields.js). Cada filtro vira um parâmetro de query
  na requisição da tabela ([`src/utils/filters.js`](src/utils/filters.js)).
- **`FormDialog`**, **`DetailsDialog`** e **`ConfirmDialog`** são os modais genéricos de criar /
  editar, visualizar e confirmar ações.
- Colunas de enum (status, tipos, prioridades) recebem rótulo e cor do chip dos mapas em
  `src/constants/<funcionalidade>.js`.

### Adicionando uma página

1. Crie um service em `src/services/` para as rotas do backend que ela usa.
2. Crie `src/pages/<funcionalidade>/` com a página e as configurações de filtros / detalhes /
   formulário.
3. Crie um arquivo de rotas em `src/router/routes/` e inclua-o em `src/router/index.js`.
4. Adicione o item da barra lateral em `src/constants/navigation.js`.

## Convenções

- Formate com o Prettier antes de commitar (`npm run format`); a configuração está em
  `.prettierrc.json`.
- As mensagens de commit seguem o [Conventional Commits](https://www.conventionalcommits.org/)
  (`feat:`, `fix:`, `refactor:`, `chore:`).

## Estrutura do projeto

Documentação detalhada de cada diretório, fluxo de navegação e páginas (com capturas de tela):
[docs/ESTRUTURA.md](docs/ESTRUTURA.md)
