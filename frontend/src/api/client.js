import axios from 'axios';

function normalizeApiBaseUrl(rawUrl) {
  if (!rawUrl || !rawUrl.trim()) return '/api';
  const cleaned = rawUrl.trim().replace(/\/+$/, '');
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
}

const baseURL = normalizeApiBaseUrl(import.meta.env.VITE_API_URL);

export const api = axios.create({
  baseURL,
  // Render free tier can take 20-45s to wake from idle sleep on the first request
  timeout: 45000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getApiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (err?.response?.data?.message) return err.response.data.message;

  const status = err?.response?.status;
  if (err?.code === 'ECONNABORTED') {
    return 'The FootballHub server is taking longer than expected to respond (it may be waking up from sleep). Please try again in a few seconds.';
  }
  if (
    !err?.response ||
    err?.code === 'ERR_NETWORK' ||
    err?.message === 'Network Error' ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    (status === 500 && !err?.response?.data?.message)
  ) {
    return 'Cannot connect to the FootballHub server. Please make sure the backend API is running and MongoDB is connected.';
  }

  return err?.message || fallback;
}

export function resolveAssetUrl(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
  const apiBase = import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.trim().replace(/\/+$/, '').replace(/\/api$/, '')
    : '';
  return `${apiBase}${url.startsWith('/') ? '' : '/'}${url}`;
}
