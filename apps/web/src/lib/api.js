import { supabase } from './supabase.js'

const BASE = import.meta.env.VITE_API_URL || ''

async function request(path, options = {}) {
  const { data: { session } } = await supabase.auth.getSession()
  const token = session?.access_token

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || 'Request failed')
  }

  return res.json()
}

export const api = {
  stores: {
    me: () => request('/api/stores/me'),
    products: (params = {}) => {
      const qs = new URLSearchParams(params).toString()
      return request(`/api/stores/products${qs ? `?${qs}` : ''}`)
    },
  },
  ai: {
    generate: (body) => request('/api/ai/generate', { method: 'POST', body: JSON.stringify(body) }),
    history: (params = {}) => {
      const qs = new URLSearchParams(params).toString()
      return request(`/api/ai/history${qs ? `?${qs}` : ''}`)
    },
  },
}
