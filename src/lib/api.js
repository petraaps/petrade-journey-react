const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');

async function request(path, options = {}) {
  let response;
  try {
    const timeout = AbortSignal.timeout(10000);
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      signal: options.signal ? AbortSignal.any([options.signal, timeout]) : timeout,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new Error('Tidak dapat menghubungi backend. Pastikan NestJS berjalan di port 3001 dan koneksi tersedia.', { cause: error });
  }

  if (response.status === 204) return;
  const data = await response.json();
  if (!response.ok) {
    const message = Array.isArray(data.message) ? data.message.join(' ') : data.message;
    const error = new Error(message || `Permintaan gagal (HTTP ${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export const authApi = {
  register: (credentials) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  login: (credentials) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
};

export function createTradesApi(accessToken, onUnauthorized) {
  async function requestTrade(path, options) {
    try {
      return await request(path, {
        ...options,
        headers: { Authorization: 'Bearer ' + accessToken },
      });
    } catch (error) {
      if (error.status === 401) onUnauthorized(accessToken);
      throw error;
    }
  }

  return {
    findAll: (signal) => requestTrade('/trades', { signal }),
    findOne: (id) => requestTrade(`/trades/${encodeURIComponent(id)}`),
    create: (trade) => requestTrade('/trades', { method: 'POST', body: JSON.stringify(trade) }),
    update: (id, trade) => requestTrade(`/trades/${encodeURIComponent(id)}`, {
      method: 'PATCH', body: JSON.stringify(trade),
    }),
    remove: (id) => requestTrade(`/trades/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  };
}
