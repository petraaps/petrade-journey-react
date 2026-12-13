const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');

async function request(path, { timeoutMs = 10000, ...options } = {}) {
  let response;
  try {
    const timeout = AbortSignal.timeout(timeoutMs);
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
  async function requestAuthenticated(path, options) {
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
    createDraft: (text) => requestAuthenticated('/ai/trade-draft', {
      method: 'POST',
      body: JSON.stringify({ text }),
      timeoutMs: 15000,
    }),
    findAll: (signal) => requestAuthenticated('/trades', { signal }),
    findOne: (id) => requestAuthenticated(`/trades/${encodeURIComponent(id)}`),
    create: (trade) => requestAuthenticated('/trades', { method: 'POST', body: JSON.stringify(trade) }),
    update: (id, trade) => requestAuthenticated(`/trades/${encodeURIComponent(id)}`, {
      method: 'PATCH', body: JSON.stringify(trade),
    }),
    remove: (id) => requestAuthenticated(`/trades/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  };
}
