const API_URL = import.meta.env.VITE_API_URL || (
  import.meta.env.DEV
    ? 'http://localhost:5000/api/v1'
    : 'https://nodejsekart.onrender.com/api/v1'
)
const API_ORIGIN = API_URL.replace(/\/api\/v1\/?$/, '')

export const getApiUrl = (path) => `${API_URL}${path}`
export const getAIChatUrl = () => `${API_ORIGIN}/api/ai/chat`

export const sendAIMessage = async (message, history = []) => {
  const response = await fetch(getAIChatUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history }),
  })
  const data = await response.json().catch(() => ({}))

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Could not get a response from the assistant')
  }

  return {
    message: data.message,
    products: Array.isArray(data.products) ? data.products : [],
    action: data.action,
  }
}

export const getProducts = async (signal) => {
  const response = await fetch(`${API_URL}/products/getProducts`, { signal })
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Could not load products')
  }

  return data.products || []
}

export const getProduct = async (productId, signal) => {
  const response = await fetch(`${API_URL}/products/${productId}`, { signal })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'Could not load product')
  return data.product
}

const cartRequest = async (path, accessToken, options = {}) => {
  const response = await fetch(getApiUrl(`/cart${path}`), {
    ...options,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}`, ...options.headers },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'Cart request failed')
  return data.cart
}

export const getCart = (accessToken) => cartRequest('', accessToken)
export const addToCart = (accessToken, productId, quantity = 1) => cartRequest('', accessToken, { method: 'POST', body: JSON.stringify({ productId, quantity }) })
export const updateCartItem = (accessToken, productId, quantity) => cartRequest(`/${productId}`, accessToken, { method: 'PUT', body: JSON.stringify({ quantity }) })
export const removeFromCart = (accessToken, productId) => cartRequest(`/${productId}`, accessToken, { method: 'DELETE' })

const authenticatedRequest = async (path, accessToken, options = {}) => {
  const response = await fetch(getApiUrl(path), { ...options, headers: { Authorization: `Bearer ${accessToken}`, ...options.headers } })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'Request failed')
  return data
}

export const getAddresses = (accessToken) => authenticatedRequest('/addresses', accessToken).then((data) => data.addresses || [])
export const getAllAddresses = (accessToken) => authenticatedRequest('/addresses/admin', accessToken).then((data) => data.addresses || [])
export const saveAddress = (accessToken, address) => authenticatedRequest('/addresses', accessToken, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(address) })
export const placeOrder = (accessToken, addressId) => authenticatedRequest('/orders', accessToken, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ addressId }) })
export const verifyPayment = (accessToken, payment) => authenticatedRequest('/orders/verify', accessToken, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payment) })
export const markPaymentFailed = (accessToken, razorpayOrderId) => authenticatedRequest('/orders/payment-failed', accessToken, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ razorpayOrderId }) })
export const getMyOrders = (accessToken) => authenticatedRequest('/orders/mine', accessToken).then((data) => data.orders || [])
export const getOrderStats = (accessToken) => authenticatedRequest('/orders/stats', accessToken).then((data) => data.stats)
export const getAnalytics = (accessToken) => authenticatedRequest('/orders/analytics', accessToken).then((data) => data.analytics)
export const getAllOrders = (accessToken) => authenticatedRequest('/orders/admin', accessToken).then((data) => data.orders || [])
export const getAllUsers = (accessToken) => authenticatedRequest('/users/allUsers', accessToken).then((data) => data.users || [])

export const createProduct = async (accessToken, product) => {
  const response = await fetch(getApiUrl('/products/addProducts'), { method: 'POST', headers: { Authorization: `Bearer ${accessToken}` }, body: product })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'Could not create product')
  return data.product
}

export const deleteProduct = (accessToken, productId) => authenticatedRequest(`/products/${productId}`, accessToken, { method: 'DELETE' })
export const updateProduct = async (accessToken, productId, product) => {
  const response = await fetch(getApiUrl(`/products/${productId}`), { method: 'PUT', headers: { Authorization: `Bearer ${accessToken}` }, body: product })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'Could not update product')
  return data.product
}
