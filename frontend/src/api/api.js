// Small fetch wrapper: adds the access token and retries once after refreshing it on a 401
const API_URL = import.meta.env.VITE_API_URL || '';
const BASE = `${API_URL}/api`;
let refreshing = null;

const saveTokens = ({ accessToken, refreshToken }) => {
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
};

export const clearTokens = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
};

const refreshTokens = async () => {
  // share one refresh call between parallel requests (tokens rotate, so a second call would fail)
  if (!refreshing) {
    refreshing = fetch(`${BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: localStorage.getItem('refreshToken') }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('refresh failed');
        saveTokens(await res.json());
        return true;
      })
      .catch(() => {
        clearTokens();
        window.dispatchEvent(new Event('auth:logout'));
        return false;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
};

export async function api(path, { method = 'GET', body, auth = true } = {}) {
  const send = () =>
    fetch(`${BASE}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(auth && localStorage.getItem('accessToken')
          ? { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
          : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

  let res = await send();
  if (res.status === 401 && auth && localStorage.getItem('refreshToken')) {
    if (await refreshTokens()) res = await send();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || 'Something went wrong');
    err.status = res.status;
    throw err;
  }
  return data;
}

export { saveTokens };
