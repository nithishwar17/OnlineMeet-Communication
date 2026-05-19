// Retry with increasing delay: 1s -> 2s -> 4s -> 8s
const delay = (ms) => new Promise((res) => setTimeout(res, ms));

export async function callWithRetry(fn, retries = 4) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (e) {
      if (e.status !== 429 || i === retries - 1) throw e;
      await delay(1000 * Math.pow(2, i));
    }
  }
}

const API_BASE_URL = '/api';

export const fetchApi = async (endpoint, options = {}) => {
  const token = localStorage.getItem('nexmeet_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const executeFetch = async () => {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = new Error('API Request Failed');
      error.status = response.status;
      try {
        const data = await response.json();
        error.message = data.message || error.message;
      } catch (e) {}
      throw error;
    }

    return response.json();
  };

  return callWithRetry(executeFetch);
};
