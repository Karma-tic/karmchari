const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');

export class ApiError extends Error {
  constructor(message, details) {
    super(message);
    this.details = details;
  }
}

const parseResponse = async (response) => {
  if (response.status === 204) return null;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(payload.message || 'Request failed', payload.details || []);
  }
  return payload;
};

export const api = {
  async get(path) {
    const response = await fetch(`${API_URL}${path}`, { credentials: 'include' });
    return parseResponse(response);
  },

  async send(path, method, body, isForm = false) {
    const response = await fetch(`${API_URL}${path}`, {
      method,
      credentials: 'include',
      headers: isForm ? undefined : { 'Content-Type': 'application/json' },
      body: isForm ? body : JSON.stringify(body)
    });
    return parseResponse(response);
  },

  post(path, body, isForm = false) {
    return this.send(path, 'POST', body, isForm);
  },

  patch(path, body) {
    return this.send(path, 'PATCH', body);
  },

  delete(path) {
    return fetch(`${API_URL}${path}`, { method: 'DELETE', credentials: 'include' }).then(parseResponse);
  }
};
