import React, { useState } from 'react';
import { api } from '../api';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function ChoreModal({ chore, prefillDate, members, onSave, onClose }) {
  const today = new Date().toISOString().slice(0, 10);

  const [title, setTitle]           = useState(chore?.title ?? '');
  const [startDate, setStartDate]   = useState(chore?.start_date ?? prefillDate ?? today);
  const [assigneeId, setAssigneeId] = useState(chore?.assignee_id ? String(chore.assignee_id) : '');
  const [recurrence, setRecurrence] = useState(chore?.recurrence ?? 'none');
  const [error, setError]           = useState('');
  const [saving, setSaving]         = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) { setError('Title is required'); return; }
    setSaving(true);
    setError('');
    try {
      const data = {
        title: title.trim(),
        start_date: startDate,
        assignee_id: assigneeId ? parseInt(assigneeId) : null,
        recurrence,
      };
      if (chore) {
        await api.updateChore(chore.chore_id, data);
      } else {
        await api.createChore(data);
      }
      onSave();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${chore.title}"? This removes all its occurrences.`)) return;
    setSaving(true);
    try {
      await api.deleteChore(chore.chore_id);
      onSave();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  const weekday = startDate ? DAYS[new Date(startDate + 'T00:00:00').getDay()] : '';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {chore ? 'Edit Chore' : 'Add Chore'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. Clean kitchen"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {recurrence === 'none' ? 'Due Date' : 'Starts On'}
            </label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
            <select
              value={assigneeId}
              onChange={e => setAssigneeId(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Unassigned</option>
              {members.map(m => (
                <option key={m.id} value={String(m.id)}>{m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Recurrence</label>
            <div className="flex gap-5">
              {[['none', 'One-time'], ['daily', 'Daily'], ['weekly', 'Weekly']].map(([val, label]) => (
                <label key={val} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="recurrence"
                    value={val}
                    checked={recurrence === val}
                    onChange={() => setRecurrence(val)}
                  />
                  <span className="text-sm">{label}</span>
                </label>
              ))}
            </div>
            {recurrence === 'weekly' && weekday && (
              <p className="text-xs text-gray-500 mt-1.5">Repeats every {weekday}</p>
            )}
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex items-center justify-between pt-2">
            <div>
              {chore && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={saving}
                  className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
                >
                  Delete chore
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Saving…' : chore ? 'Save Changes' : 'Add Chore'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
