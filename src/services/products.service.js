import api, { mockAdapter } from './api'

// TODO: remove the mock below once the backend route exists.
const MOCK_PRODUCT_NAMES = [
  'Cadeira', 'Mesa', 'Armário', 'Estante', 'Cômoda', 'Rack', 'Escrivaninha', 'Banco',
  'Sofá', 'Poltrona', 'Criado-mudo', 'Painel de TV', 'Sapateira', 'Guarda-roupa', 'Aparador', 'Balcão',
]

/** 80 products: { id: 'P001', produto: 'Cadeira P' }, ... (names repeat with a size suffix). */
const MOCK_PRODUCTS = Array.from({ length: 80 }, (_, i) => ({
  id: `P${String(i + 1).padStart(3, '0')}`,
  produto: `${MOCK_PRODUCT_NAMES[i % MOCK_PRODUCT_NAMES.length]} ${['P', 'M', 'G', 'GG', 'XG'][Math.floor(i / MOCK_PRODUCT_NAMES.length)]}`,
}))

function mockSearch({ search = '', limit = 20 } = {}) {
  const term = search.trim().toLowerCase()
  const products = MOCK_PRODUCTS
    .filter((product) => product.produto.toLowerCase().includes(term))
    .slice(0, limit)
  return mockAdapter(products, 200, 300)
}

export const productsService = {
  /**
   * Products table, paginated: GET /products.
   * TODO: confirm the query param names with the backend.
   * @param {{ page: number, limit: number }} params - plus the page's filters, if any
   * @returns {Promise<{ title, header, table, pagination }>} see src/utils/reports.js for the format
   */
  async getProducts(params) {
    const { data } = await api.get('/products', { params })
    return data
  },

  /**
   * Products matching a search, for select fields (e.g. the order form's "Produto").
   * TODO: confirm the route and query params with the backend.
   * @param {{ search?: string, limit?: number }} params
   * @returns {Promise<{ id: string, produto: string }[]>} assumed format, not confirmed yet
   */
  async search(params) {
    const { data } = await api.get('/products', {
      params,
      adapter: mockSearch(params), // TODO: remove to hit the real API
    })
    return data
  },
}
