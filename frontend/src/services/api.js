import axios from 'axios'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  timeout: 10000,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN'
})

let csrfRequest

const hasCsrfCookie = () => document.cookie.split('; ')
  .some(cookie => cookie.startsWith('XSRF-TOKEN='))

apiClient.interceptors.request.use(async config => {
  const method = (config.method || 'get').toLowerCase()
  if (!['get', 'head', 'options'].includes(method) && !hasCsrfCookie()) {
    csrfRequest ||= apiClient.get('/auth/csrf').finally(() => { csrfRequest = null })
    await csrfRequest
  }
  return config
})

const path = (key, params = {}) => {
  let p = import.meta.env[key]
  if (!p) throw new Error(`API path ${key} is not configured.`)
  Object.entries(params).forEach(([k, v]) => { p = p.replace(`:${k}`, encodeURIComponent(v)) })
  return p
}

export const hotelApi = {
  search:         (params)          => apiClient.get(path('VITE_API_HOTEL_SEARCH_PATH'), { params }),
  details:        (id)              => apiClient.get(path('VITE_API_HOTEL_DETAILS_PATH', { id })),
  availability:   (id, params)      => apiClient.get(path('VITE_API_AVAILABILITY_PATH', { id }), { params }),
  priceEstimate:  (params)          => apiClient.post(path('VITE_API_PRICE_ESTIMATE_PATH'), null, { params }),
  createBooking:  (payload)         => apiClient.post(path('VITE_API_CREATE_BOOKING_PATH'), payload),
  getBooking:     (reference)       => apiClient.get(path('VITE_API_GET_BOOKING_PATH', { reference })),
  lookupBooking:  (reference, email)=> apiClient.post(path('VITE_API_LOOKUP_BOOKING_PATH'), null, { params: { reference, email } }),
  cancelBooking:  (reference)       => apiClient.post(path('VITE_API_CANCEL_BOOKING_PATH', { reference })),
  myBookings:     ()                => apiClient.get('/bookings/mine')
}

export const authApi = {
  me:       ()           => apiClient.get('/auth/me'),
  register: (payload)    => apiClient.post('/auth/register', payload),
  login:    (payload)    => apiClient.post('/auth/login', payload),
  logout:   ()           => apiClient.post('/auth/logout')
}
