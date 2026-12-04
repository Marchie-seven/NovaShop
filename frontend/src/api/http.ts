import axios from 'axios'
import { mockAdapter } from '../mock/adapter'

export const useMock = import.meta.env.VITE_USE_MOCK !== 'false'
export const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '')
const tokenKey = useMock ? 'nova.mock.token' : 'nova.api.token'

export const session = {
  get: () => localStorage.getItem(tokenKey),
  set: (token: string) => localStorage.setItem(tokenKey, token),
  clear: () => localStorage.removeItem(tokenKey),
}

export const http = axios.create({
  baseURL: apiBase,
  timeout: 10000,
  ...(useMock ? { adapter: mockAdapter } : {}),
})

http.interceptors.request.use((config) => {
  const token = session.get()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

http.interceptors.response.use(undefined, (error: unknown) => {
  if (!axios.isAxiosError(error)) return Promise.reject(error)
  const status = error.response?.status
  const requestToken = error.config?.headers.get('Authorization')
  if (status === 401 && requestToken && requestToken === `Bearer ${session.get()}`) {
    session.clear()
    window.dispatchEvent(new Event('nova:session-expired'))
  }
  const body = error.response?.data
  const detail = body?.detail
  const defaults: Record<number, string> = {
    401: '请登录后继续。', 403: '你没有权限执行此操作。', 404: '请求的内容不存在。',
    409: '数据已变更，请刷新后重试。', 422: '请检查输入内容。', 500: '服务暂时不可用，请稍后再试。',
  }
  const message = typeof detail === 'string' ? detail
    : Array.isArray(detail) && typeof detail[0]?.msg === 'string' ? detail[0].msg
    : typeof body?.message === 'string' ? body.message
    : status ? defaults[status] || `请求失败（${status}）`
    : error.code === 'ECONNABORTED' ? '请求超时，请重试。' : '无法连接服务，请检查网络后重试。'
  return Promise.reject(new Error(message))
})
