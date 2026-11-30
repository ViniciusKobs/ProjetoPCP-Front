import api from './api'

export const importsService = {
  /**
   * Uploads one import file: POST /import/{path}, multipart with a `file` field.
   * Silent on success (the page shows the result); errors still toast.
   * @param {string} path - see IMPORT_TYPES (src/constants/imports.js)
   * @param {File} file - JSON array of objects
   * @returns {Promise<number>} how many records were imported
   */
  async importFile(path, file) {
    const form = new FormData()
    form.append('file', file)
    // Overrides the JSON default; axios then lets the browser set the multipart boundary.
    const { data } = await api.post(`/import/${path}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      silent: true,
    })
    return data.imported
  },
}
