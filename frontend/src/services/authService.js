import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
})

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export function extractErrorMessage(error) {
  const detail = error?.response?.data?.detail
  if (Array.isArray(detail)) {
    return detail.map((item) => `${item.loc?.at(-1) ?? 'field'}: ${item.msg}`).join('; ')
  }
  if (typeof detail === 'string' && detail.trim()) {
    return detail
  }
  if (error?.response?.status >= 500) {
    return 'Server error. Please try again later.'
  }
  if (error?.request && !error?.response) {
    return 'Network error. Please check your connection and backend server.'
  }
  return 'Authentication failed. Please try again.'
}

export async function loginUser({ identifier, password }) {
  const { data } = await api.post('/auth/login', { identifier, password })
  return data
}

export async function registerUser(payload) {
  const { data } = await api.post('/auth/register', payload)
  return data
}

export async function logoutUser() {
  await api.post('/auth/logout')
}

export async function resetPassword({ identifier, new_password, confirm_password }) {
  const { data } = await api.post('/auth/forgot-password', {
    identifier,
    new_password,
    confirm_password,
  })
  return data
}
