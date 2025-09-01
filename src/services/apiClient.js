import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000',
  timeout: 10000,
});

// Logging middleware: logs request & response to sessionStorage (key: app_logs)
const pushLog = (entry) => {
  try {
    const key = 'app_logs';
    const logs = JSON.parse(sessionStorage.getItem(key) || '[]');
    logs.push(entry);
    sessionStorage.setItem(key, JSON.stringify(logs));
  } catch (e) {
    // ignore storage errors
  }
};

api.interceptors.request.use((config) => {
  const entry = {
    type: 'request',
    time: new Date().toISOString(),
    method: config.method,
    url: (config.baseURL || '') + (config.url || ''),
    data: config.data || null,
    params: config.params || null
  };
  console.log('[LOG req]', entry);
  pushLog(entry);
  return config;
});

api.interceptors.response.use(
  (res) => {
    const entry = {
      type: 'response',
      time: new Date().toISOString(),
      url: (res.config.baseURL || '') + (res.config.url || ''),
      status: res.status,
      data: res.data
    };
    console.log('[LOG res]', entry);
    pushLog(entry);
    return res;
  },
  (err) => {
    const entry = {
      type: 'response-error',
      time: new Date().toISOString(),
      message: err.message,
      status: err?.response?.status,
      url: err?.config ? (err.config.baseURL || '') + (err.config.url || '') : undefined
    };
    console.error('[LOG err]', entry);
    pushLog(entry);
    return Promise.reject(err);
  }
);
