import { api } from './apiClient';


const genCode = (len = 6) => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let out = '';
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
};

const URLS_KEY = 'mock_urls_v1';
const CLICKS_KEY = 'mock_clicks_v1';

const isRemote = !!process.env.REACT_APP_API_BASE_URL;


let createShortUrl, resolveCode, listUrls, getUrlStats;

if (isRemote) {
  createShortUrl = async (payload) => {
    const { data } = await api.post('/urls/shorten', payload);
    return data;
  };

  resolveCode = async (code, referrer) => {
    const { data } = await api.post(`/urls/${code}/resolve`, { referrer });
    return data;
  };

  listUrls = async () => {
    const { data } = await api.get('/urls');
    return data;
  };

  getUrlStats = async (code) => {
    const { data } = await api.get(`/urls/${code}/stats`);
    return data;
  };
}


else {
  const readUrls = () => JSON.parse(localStorage.getItem(URLS_KEY) || '{}');
  const writeUrls = (obj) => localStorage.setItem(URLS_KEY, JSON.stringify(obj));
  const readClicks = () => JSON.parse(localStorage.getItem(CLICKS_KEY) || '{}');
  const writeClicks = (obj) => localStorage.setItem(CLICKS_KEY, JSON.stringify(obj));

  createShortUrl = async ({ longUrl, validityMins = 30, customCode }) => {
    const urls = readUrls();
    if (customCode && urls[customCode]) {
      const err = new Error('Custom shortcode already exists');
      err.status = 409;
      throw err;
    }

    let code = customCode || genCode(6);
    while (urls[code]) code = genCode(6);

    const createdAt = new Date().toISOString();
    const expiresAt = new Date(Date.now() + (Number(validityMins) || 30) * 60 * 1000).toISOString();

    const obj = {
      code,
      shortUrl: `${window.location.origin}/${code}`,
      longUrl,
      createdAt,
      expiresAt,
      clicks: 0
    };
    urls[code] = obj;
    writeUrls(urls);
    return obj;
  };

  resolveCode = async (code, referrer = 'direct') => {
    const urls = readUrls();
    const clicks = readClicks();
    const u = urls[code];
    if (!u) {
      const err = new Error('Not found');
      err.status = 404;
      throw err;
    }

    if (new Date(u.expiresAt) < new Date()) {
      const err = new Error('Expired');
      err.status = 410;
      throw err;
    }

    const c = { ts: new Date().toISOString(), source: referrer || 'direct', geo: 'Unknown' };
    clicks[code] = clicks[code] || [];
    clicks[code].push(c);
    writeClicks(clicks);

    urls[code].clicks = (urls[code].clicks || 0) + 1;
    writeUrls(urls);

    return { longUrl: u.longUrl };
  };

  listUrls = async () => {
    const urls = readUrls();
    return Object.values(urls).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  getUrlStats = async (code) => {
    const urls = readUrls();
    const clicks = readClicks();
    const u = urls[code];
    if (!u) {
      const err = new Error('Not found');
      err.status = 404;
      throw err;
    }
    return { ...u, clicks: clicks[code] || [] };
  };
}

export { createShortUrl, resolveCode, listUrls, getUrlStats };
