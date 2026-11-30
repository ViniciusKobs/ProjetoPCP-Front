/**
 * Data imports (POST /import/{path}), in the order they must run: each one
 * references records created by the ones before it (`requires`). Every file is
 * a JSON array of objects; samples live in the backend repo under seeds/.
 * Imports only create records, so importing the same codes twice fails.
 */
export const IMPORT_TYPES = [
  {
    key: 'recursos',
    path: 'recursos',
    label: 'Recursos',
    file: 'recursos.json',
    description: 'Máquinas, postos manuais e equipes, com a capacidade em horas por dia.',
    requires: [],
  },
  {
    key: 'materiais',
    path: 'materiais',
    label: 'Materiais',
    file: 'materiais.json',
    description: 'Matérias-primas, componentes e embalagens.',
    requires: [],
  },
  {
    key: 'produtos',
    path: 'produtos',
    label: 'Produtos',
    file: 'produtos.json',
    description: 'Produtos com o roteiro de produção (passos e recurso de cada passo).',
    requires: ['recursos'],
  },
  {
    key: 'estrutura-produtos',
    path: 'estrutura-produtos',
    label: 'Estrutura de produtos',
    file: 'estrutura_produtos.json',
    description: 'Materiais que compõem cada produto, com quantidade e perda.',
    requires: ['produtos', 'materiais'],
  },
  {
    key: 'estoque',
    path: 'estoque',
    label: 'Estoque',
    file: 'estoque.json',
    description: 'Quantidades disponível, reservada e mínima de cada material.',
    requires: ['materiais'],
  },
  {
    key: 'pedidos',
    path: 'pedidos',
    label: 'Pedidos',
    file: 'pedidos.json',
    description: 'Pedidos de venda. Clientes que ainda não existem são criados pelo nome.',
    requires: ['produtos'],
  },
  {
    key: 'ordens-producao',
    path: 'ordens-producao',
    label: 'Ordens de produção',
    file: 'ordens_producao.json',
    description: 'Ordens de produção. As datas previstas são recalculadas pela fila.',
    requires: ['produtos', 'pedidos'],
  },
]
