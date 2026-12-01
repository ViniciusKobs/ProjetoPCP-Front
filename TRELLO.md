# Quadro Trello — Projeto PCP

Quadro simulado do projeto PCP, montado a partir do histórico de desenvolvimento dos dois repositórios:

- **Backend:** [ProjetoPCP-Back](https://github.com/PedroBaumhardt/ProjetoPCP-Back), o servidor e as regras de negócio
- **Frontend:** ProjetoPCP-Front, o sistema web usado pela equipe de planejamento

| Lista                 | Backend | Frontend |
|-----------------------|:-------:|:--------:|
| 📋 Backlog            | 8       | 7        |
| 🚧 Em desenvolvimento | 0       | 0        |
| ✅ Concluído          | 12      | 12       |

<br><br>

---

## 📋 Backlog · Backend

### Relatórios para o painel inicial
`backend` `relatórios`

O painel inicial precisa de dados de vendas por mês e por ano, e de um resumo dos pedidos.

**Critérios de aceite**
- Vendas do mês e do ano selecionados, prontas para exibir em gráfico
- Resumo dos pedidos para exibir em tabela

<br>

---

### Listagens em páginas
`backend` `listagens`

Com o crescimento da base, as listagens não devem trazer todos os registros de uma vez.

**Critérios de aceite**
- As listagens são entregues em páginas, com o total de registros

<br>

---

### Recuperação de senha
`backend` `acesso`

O usuário que esqueceu a senha deve conseguir criar uma nova sem precisar de outra pessoa.

**Critérios de aceite**
- O usuário pede a recuperação e recebe um link por e-mail
- A nova senha segue as mesmas regras do cadastro

<br>

---

### Perfis de acesso
`backend` `acesso`

Nem todo usuário deve poder importar dados ou mexer na fila de produção.

**Critérios de aceite**
- Perfis definidos (ex.: administrador e operador)
- Importação e operações da fila liberadas apenas para os perfis autorizados

<br>

---

### Ajustes no cancelamento
`backend` `pedidos` `ordens de produção` `estoque`

Hoje não é possível cancelar um pedido, e ao cancelar uma ordem já iniciada os materiais reservados para ela continuam presos.

**Critérios de aceite**
- Um pedido pode ser cancelado, cancelando junto a sua ordem de produção
- Ao cancelar uma ordem iniciada, o material reservado e não usado volta para o estoque

<br>

---

### Consulta de recursos
`backend` `listagens`

A consulta de recursos (máquinas e postos de trabalho) deve ter as mesmas buscas e ordenação das outras listagens.

<br>

---

### Notificações
`backend`

Avisar a equipe sobre acontecimentos importantes sem que ela precise procurar.

**Critérios de aceite**
- Notificação quando uma ordem é concluída, quando falta material para iniciar uma ordem e quando um pedido está atrasado
- Notificações podem ser marcadas como lidas

<br>

---

### Testes automatizados
`backend` `qualidade`

Garantir que as regras de produção continuem funcionando a cada mudança, começando pela fila, pelas datas previstas e pelo controle de estoque.

<br><br>

---

## 📋 Backlog · Frontend

### Painel inicial com dados reais
`frontend` `painel` · depende de **Relatórios para o painel inicial**

Os gráficos de vendas e a tabela de pedidos do painel já estão prontos e só aguardam os dados.

<br>

---

### Listagens em páginas
`frontend` `listagens` · depende de **Listagens em páginas** (backend)

As tabelas devem buscar uma página de cada vez e mostrar o total de registros.

<br>

---

### Telas de recuperação de senha
`frontend` `acesso` · depende de **Recuperação de senha** (backend)

Link "Esqueci minha senha" na tela de login e telas para pedir a recuperação e definir a nova senha.

<br>

---

### Página não encontrada
`frontend`

Ao acessar um endereço que não existe, mostrar uma mensagem amigável com um botão para voltar ao início.

<br>

---

### Tela de recursos
`frontend` · depende de **Consulta de recursos**

Tela para consultar as máquinas e postos de trabalho da fábrica.

<br>

---

### Notificações
`frontend` · depende de **Notificações** (backend)

Exibir as notificações no sino do topo da tela.

<br>

---

### Testes automatizados
`frontend` `qualidade`

Testes das partes reaproveitadas em todas as telas: tabelas, filtros, formulários e datas.

<br><br>

---

## 🚧 Em desenvolvimento

_Nenhum card em desenvolvimento._

<br><br>

---

## ✅ Concluído · Backend

### Base do servidor
`backend` `infra` · concluído em 28/11

Preparar o projeto do servidor, a organização do código e o banco de dados, de forma que qualquer pessoa da equipe consiga rodar o sistema na própria máquina.

<br>

---

### Banco de dados da produção
`backend` `banco` · concluído em 24/11

Definir como as informações da fábrica são guardadas: recursos, materiais, produtos, roteiros de fabricação, estrutura dos produtos, estoque, clientes, pedidos, ordens de produção e usuários.

<br>

---

### Importação de dados por arquivo
`backend` `importação` · concluído em 21/11

Permitir carregar os cadastros e movimentos da empresa a partir de arquivos, na ordem: recursos, materiais, produtos, estruturas, estoque, pedidos e ordens de produção.

**Critérios de aceite**
- Se algum item do arquivo tiver erro, nada é importado e o sistema informa o que corrigir
- Arquivos de exemplo disponíveis para testes

<br>

---

### Cadastro e login de usuários
`backend` `acesso` · concluído em 29/11

Apenas usuários cadastrados acessam o sistema.

**Critérios de aceite**
- Cadastro com e-mail e senha forte (8+ caracteres, com maiúscula, minúscula, número e caractere especial)
- Login liberando o acesso às demais funções; sem login, nada é acessível

<br>

---

### Consulta dos cadastros
`backend` `listagens` · concluído em 29/11

Disponibilizar a consulta de recursos, materiais, produtos, estruturas, clientes, pedidos e ordens de produção, tanto em lista quanto o detalhe de cada registro, num formato pronto para exibir em tabela.

**Critérios de aceite**
- Todas as respostas seguem o mesmo padrão, com mensagem de sucesso ou erro
- É possível consultar os materiais que compõem cada produto

<br>

---

### Pedidos de venda
`backend` `pedidos` · concluído em 29/11

Registrar os pedidos dos clientes.

**Critérios de aceite**
- Ao criar um pedido, a ordem de produção dele é criada automaticamente
- A prioridade do pedido pode ser alterada (baixa, normal ou alta)

<br>

---

### Ciclo da ordem de produção
`backend` `ordens de produção` · concluído em 28/11

Acompanhar a ordem de produção do início ao fim: liberada → em produção → concluída, ou cancelada.

**Critérios de aceite**
- A quantidade da ordem não pode ser menor que o lote mínimo do produto
- A produção é registrada lote a lote; ao atingir a quantidade planejada a ordem é concluída sozinha
- A prioridade da ordem pode ser alterada

<br>

---

### Controle de estoque
`backend` `estoque` · concluído em 25/11

Garantir que não falte material para o que já foi iniciado.

**Critérios de aceite**
- Ao iniciar uma ordem, os materiais necessários ficam reservados
- Cada lote produzido consome o material reservado
- Entrada de material no estoque

<br>

---

### Fila de produção com datas previstas
`backend` `ordens de produção` · concluído em 27/11

As ordens de produção ficam numa fila, e o sistema calcula quando cada uma vai começar e terminar.

**Critérios de aceite**
- Cada ordem começa quando a anterior termina, considerando o tempo de fabricação do produto
- Ao mudar uma ordem de posição, cancelar ou concluir, as datas das demais são recalculadas

<br>

---

### Numeração automática
`backend` `pedidos` `ordens de produção` · concluído em 29/11

Pedidos, ordens de produção, produtos, materiais e recursos recebem o código automaticamente (ex.: PED-0001, OP-0001), sem o usuário precisar informar. Os códigos vindos da importação são mantidos.

<br>

---

### Buscas e ordenação nas listagens
`backend` `listagens` · concluído em 29/11

Permitir encontrar rapidamente o que se procura nas listagens de pedidos, produtos, materiais e ordens de produção.

**Critérios de aceite**
- Busca pelos principais campos de cada listagem (número, código, produto, datas, status, prioridade, tipo)
- Ordenação por qualquer coluna; status e prioridade seguem a ordem do processo, não a alfabética
- Ordens de produção aparecem, por padrão, na ordem da fila

<br>

---

### Documentação da API
`backend` `docs` · concluído em 28/11

Explicar como rodar o servidor, como usá-lo e quais são as regras de produção, com uma coleção pronta de chamadas para testes.

<br><br>

---

## ✅ Concluído · Frontend

### Base do sistema web
`frontend` `infra` · concluído em 29/11

Preparar o projeto do sistema web e conectá-lo ao servidor, com um jeito simples de subir tudo junto na máquina de cada pessoa da equipe.

<br>

---

### Login e cadastro
`frontend` `acesso` · concluído em 29/11

**Critérios de aceite**
- Tela de login; depois de entrar, o usuário volta para a página que tentava acessar
- Tela de criar conta, que já entra no sistema ao terminar
- Regras de senha avisadas na própria tela, antes de enviar

<br>

---

### Menu e avisos do sistema
`frontend` `layout` · concluído em 22/11

Menu lateral com acesso a todas as telas, topo com o usuário logado e avisos rápidos de sucesso ou erro após cada ação.

<br>

---

### Componentes padrão para relatórios
`frontend` `listagens` · concluído em 29/11

Criar as peças reaproveitadas por todas as telas e pelos relatórios futuros, para que elas tenham o mesmo visual e comportamento.

**Critérios de aceite**
- Tabela com paginação, atualização, ordenação por coluna e ações por linha
- Janela de filtros configurável por tela
- Formulários com validação e busca de opções
- Janelas de detalhes e de confirmação

<br>

---

### Painel inicial
`frontend` `painel` · concluído em 22/11

Tela inicial com espaço para os gráficos de vendas do mês e do ano e para o resumo de pedidos. Enquanto os relatórios não existem, o painel indica que estão pendentes.

<br>

---

### Tela de pedidos
`frontend` `pedidos` · concluído em 29/11

**Critérios de aceite**
- Lista de pedidos com busca e ordenação
- Criar pedido escolhendo cliente e produto
- Ver detalhes e alterar a prioridade

<br>

---

### Tela de produtos
`frontend` `produtos` · concluído em 29/11

**Critérios de aceite**
- Lista de produtos ativos e inativos, com busca por código e descrição
- Detalhes do produto com os materiais que o compõem

<br>

---

### Tela de ordens de produção
`frontend` `ordens de produção` · concluído em 29/11

**Critérios de aceite**
- Lista na ordem da fila, com busca e ordenação
- Criar ordem, ver detalhes e alterar prioridade
- Subir ou descer a ordem na fila
- Iniciar, registrar lote produzido e cancelar, com confirmação; cada ação só aparece quando é permitida

<br>

---

### Tela de materiais e estoque
`frontend` `materiais` `estoque` · concluído em 29/11

**Critérios de aceite**
- Lista de materiais com busca por código, descrição e tipo
- Detalhes com estoque disponível, reservado e livre
- Registrar entrada de material

<br>

---

### Tela de importação
`frontend` `importação` · concluído em 29/11

**Critérios de aceite**
- Um envio para cada tipo de arquivo, na ordem certa e indicando do que cada um depende
- Resultado na própria tela: quantos itens foram importados ou quais erros corrigir

<br>

---

### Calendário de produção
`frontend` `calendário` · concluído em 29/11

Ver num calendário mensal as entregas dos pedidos e as datas de início, fim previsto e conclusão das ordens de produção.

**Critérios de aceite**
- Escolher quais tipos de data aparecem, cada um com sua cor
- Ao clicar num dia, ver os pedidos e ordens daquele dia

<br>

---

### Documentação do sistema web
`frontend` `docs` · concluído em 30/11

Explicar como rodar o sistema, como o código está organizado e como funciona cada tela, com imagens.
