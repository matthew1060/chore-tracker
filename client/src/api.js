const BASE = '/api';

async function request(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.status === 204 ? null : res.json();
}

export const api = {
  getMembers:   ()         => request('GET',    '/members'),
  addMember:    (name)     => request('POST',   '/members', { name }),
  deleteMember: (id)       => request('DELETE', `/members/${id}`),

  getInstances: (from, to) => request('GET',    `/chores/instances?from=${from}&to=${to}`),
  createChore:  (data)     => request('POST',   '/chores', data),
  updateChore:  (id, data) => request('PUT',    `/chores/${id}`, data),
  deleteChore:  (id)       => request('DELETE', `/chores/${id}`),

  markDone:   (id, date) => request('POST',   `/chores/${id}/complete`, { date }),
  unmarkDone: (id, date) => request('DELETE', `/chores/${id}/complete/${date}`),
};
