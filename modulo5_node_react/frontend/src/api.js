const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    const message = data.errors?.length ? data.errors.join('\n') : data.message || 'Erro na requisição.';
    throw new Error(message);
  }

  return data.data;
}
