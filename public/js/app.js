const API = '/api';

const Auth = {
  getToken: () => localStorage.getItem('cv_token'),
  getUser: () => JSON.parse(localStorage.getItem('cv_user') || 'null'),
  set: (token, user) => {
    localStorage.setItem('cv_token', token);
    localStorage.setItem('cv_user', JSON.stringify(user));
  },
  clear: () => {
    localStorage.removeItem('cv_token');
    localStorage.removeItem('cv_user');
  }
};

async function req(endpoint, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...opts.headers };
  if (Auth.getToken()) headers['Authorization'] = `Bearer ${Auth.getToken()}`;
  const res = await fetch(`${API}${endpoint}`, { ...opts, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// Bearer token check

// Clear auth helper
