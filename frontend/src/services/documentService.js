import { api } from './authService'

export const SUPPORTED_EXTENSIONS = [
  'pdf',
  'docx',
  'doc',
  'txt',
  'xlsx',
  'xls',
  'csv',
  'pptx',
  'ppt',
  'md',
  'rtf',
]

export const MAX_FILE_SIZE_MB = 20
export const MAX_FILES_PER_UPLOAD = 10

export async function fetchDocuments() {
  const { data } = await api.get('/documents')
  return data
}

export async function uploadDocuments(files, onProgress) {
  const body = new FormData()
  for (const file of files) {
    body.append('files', file)
  }
  const { data } = await api.post('/documents/upload', body, {
    onUploadProgress: (progressEvent) => {
      if (!onProgress || !progressEvent.total) return
      const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100)
      onProgress(percent)
    },
  })
  return data
}

export async function deleteDocument(docId) {
  await api.delete(`/documents/${docId}`)
}

export async function fetchProcessingDetails(docId) {
  const { data } = await api.get(`/documents/${docId}/processing-details`)
  return data
}

export async function fetchDocumentChunks(docId, { page = 1, pageSize = 10, search = '' } = {}) {
  const { data } = await api.get(`/documents/${docId}/chunks`, {
    params: { page, page_size: pageSize, search },
  })
  return data
}

export async function reprocessDocument(docId) {
  const { data } = await api.post(`/documents/${docId}/reprocess`)
  return data
}
