// Talks to the /api functions (server/router.js).
export class ApiError extends Error {
  constructor(status, data) {
    super(data?.error || `Request failed (${status})`)
    this.status = status
    this.data = data ?? {}
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  let res
  try {
    res = await fetch(`/api/${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, { error: 'Cannot reach the studio server. Check your connection.' })
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, data)
  return data
}

const enc = encodeURIComponent

export const api = {
  products: () => request('products'),
  checkPromo: (code) => request('promo', { method: 'POST', body: { code } }),
  createOrder: (order) => request('orders', { method: 'POST', body: order }),
  sendMessage: (message) => request('messages', { method: 'POST', body: message }),
  subscribe: (email, source) => request('subscribe', { method: 'POST', body: { email, source } }),
  login: (login, password, remember) => request('admin/login', { method: 'POST', body: { login, password, remember } }),

  admin: (token) => ({
    data: () => request('admin/data', { token }),
    setOrderStatus: (id, status) => request(`admin/orders/${enc(id)}`, { method: 'PATCH', body: { status }, token }),
    createProduct: (product) => request('admin/products', { method: 'POST', body: product, token }),
    updateProduct: (id, fields) => request(`admin/products/${enc(id)}`, { method: 'PATCH', body: fields, token }),
    deleteProduct: (id) => request(`admin/products/${enc(id)}`, { method: 'DELETE', token }),
    setMessageRead: (id, read) => request(`admin/messages/${enc(id)}`, { method: 'PATCH', body: { read }, token }),
    deleteMessage: (id) => request(`admin/messages/${enc(id)}`, { method: 'DELETE', token }),
    deleteSubscriber: (email) => request(`admin/subscribers/${enc(email)}`, { method: 'DELETE', token }),
    createPromo: (code, percent) => request('admin/promos', { method: 'POST', body: { code, percent }, token }),
    setPromoActive: (code, active) => request(`admin/promos/${enc(code)}`, { method: 'PATCH', body: { active }, token }),
    deletePromo: (code) => request(`admin/promos/${enc(code)}`, { method: 'DELETE', token }),
  }),
}
