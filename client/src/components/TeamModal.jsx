import React, { useState } from 'react';
import { api } from '../api';

export default function TeamModal({ members, onUpdate, onClose }) {
  const [newName, setNewName] = useState('');
  const [error, setError]    = useState('');
  const [loading, setLoading] = useState(false);

  async function handleAdd(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    setLoading(true);
    setError('');
    try {
      await api.addMember(newName.trim());
      setNewName('');
      onUpdate();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Remove ${name}? Their chores remain but will show as unassigned.`)) return;
    setError('');
    try {
      await api.deleteMember(id);
      onUpdate();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm mx-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Team Members</h2>
        <ul className="mb-4 divide-y divide-gray-100 max-h-52 overflow-y-auto">
          {members.length === 0 && (
            <li className="text-sm text-gray-400 py-3 text-center">No members yet.</li>
          )}
          {members.map(m => (
            <li key={m.id} className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-sm font-semibold flex items-center justify-center">
                  {m.name[0].toUpperCase()}
                </span>
                <span className="text-sm text-gray-800">{m.name}</span>
              </div>
              <button
                onClick={() => handleDelete(m.id, m.name)}
                className="text-xs text-red-500 hover:text-red-700"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            placeholder="New member name"
            className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            Add
          </button>
        </form>
        {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
        <div className="mt-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
