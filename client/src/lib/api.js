import axios from 'axios';

export const api = axios.create({ baseURL: `${import.meta.env.VITE_API_URL || ''}/api`, withCredentials: true });

// CSRF token is kept in memory and re-fetched on demand (also after a page reload).
let csrfToken = null;
let csrfPromise = null;
const getCsrf = () => {
  if (csrfToken) return Promise.resolve(csrfToken);
  csrfPromise ||= api.get('/auth/csrf').then((r) => (csrfToken = r.data.csrfToken)).finally(() => (csrfPromise = null));
  return csrfPromise;
};

api.interceptors.request.use(async (config) => {
  if (!['get', 'head', 'options'].includes((config.method || 'get').toLowerCase())) {
    config.headers['X-CSRF-Token'] = await getCsrf();
  }
  return config;
});

let refreshing = null;
api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const { response, config } = error;
    if (!response) return Promise.reject(error);
    if (response.status === 403 && /CSRF/i.test(response.data?.message || '') && !config._csrfRetry) {
      csrfToken = null;
      config._csrfRetry = true;
      return api(config);
    }
    const isAuthCall = /\/auth\/(login|register|refresh|logout)/.test(config.url || '');
    if (response.status === 401 && !isAuthCall && !config._retry) {
      config._retry = true;
      try {
        refreshing ||= api.post('/auth/refresh').finally(() => (refreshing = null));
        await refreshing;
        return api(config);
      } catch {
        window.dispatchEvent(new Event('auth:expired'));
      }
    }
    return Promise.reject(error);
  },
);

export const errorMessage = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';
export const fieldErrors = (e) => e?.response?.data?.details || {};
export const resetCsrf = () => (csrfToken = null);
export const assetUrl = (p) => (!p ? null : p.startsWith('http') ? p : `${import.meta.env.VITE_API_URL || ''}${p}`);
