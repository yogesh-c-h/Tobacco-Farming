import axios from 'axios';
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});
api.interceptors.request.use(c => { const t = localStorage.getItem('token'); if (t) c.headers.Authorization = 'Bearer ' + t; return c; });
api.interceptors.response.use(r => r, e => { if (e.response?.status === 401 && localStorage.getItem('token')) { localStorage.clear(); location.href = '/login'; } return Promise.reject(e); });
export const msg = async e => { const d = e.response?.data; if (d instanceof Blob) { try { return JSON.parse(await d.text()).message; } catch { /* fall through */ } } return d?.message || e.message; };
export const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);
export default api;
