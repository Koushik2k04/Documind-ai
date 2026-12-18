import { api } from './authService'

export async function askQuestion({ question, documentIds, conversationId }) {
  const { data } = await api.post('/chat/ask', {
    question,
    document_ids: documentIds,
    conversation_id: conversationId ?? null,
  })
  return data
}

export async function fetchConversations() {
  const { data } = await api.get('/chat/conversations')
  return data
}

export async function fetchConversationMessages(convId) {
  const { data } = await api.get(`/chat/conversations/${convId}`)
  return data
}

export async function deleteConversation(convId) {
  await api.delete(`/chat/conversations/${convId}`)
}
