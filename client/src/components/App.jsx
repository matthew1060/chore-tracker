import React, { useState, useEffect, useCallback } from 'react';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { api } from '../api';
import Calendar from './Calendar';
import ChoreModal from './ChoreModal';
import TeamModal from './TeamModal';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function App() {
  const now = new Date();
  const todayStr = format(now, 'yyyy-MM-dd');

  const [viewYear, setViewYear]     = useState(now.getFullYear());
  const [viewMonth, setViewMonth]   = useState(now.getMonth());
  const [instances, setInstances]   = useState([]);
  const [members, setMembers]       = useState([]);
  const [choreModal, setChoreModal] = useState(null);
  const [teamModal, setTeamModal]   = useState(false);
  const [loading, setLoading]       = useState(false);

  const loadInstances = useCallback(async () => {
    setLoading(true);
    try {
      const from = format(startOfMonth(new Date(viewYear, viewMonth)), 'yyyy-MM-dd');
      const to   = format(endOfMonth(new Date(viewYear, viewMonth)),   'yyyy-MM-dd');
      setInstances(await api.getInstances(from, to));
    } catch (err) {
      console.error('Failed to load instances:', err);
    } finally {
      setLoading(false);
    }
  }, [viewYear, viewMonth]);

  const loadMembers = useCallback(async () => {
    try {
      setMembers(await api.getMembers());
    } catch (err) {
      console.error('Failed to load members:', err);
    }
  }, []);

  useEffect(() => { loadInstances(); }, [loadInstances]);
  useEffect(() => { loadMembers(); }, [loadMembers]);

  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  }

  function nextMonth() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  }

  function goToday() {
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
  }

  async function handleToggle(chore) {
    try {
      if (chore.completed) {
        await api.unmarkDone(chore.chore_id, chore.due_date);
      } else {
        await api.markDone(chore.chore_id, chore.due_date);
      }
      await loadInstances();
    } catch (err) {
      console.error('Toggle failed:', err);
    }
  }

  async function handleSave() {
    setChoreModal(null);
    await Promise.all([loadInstances(), loadMembers()]);
  }

  const overdueCount = instances.filter(i => !i.completed && i.due_date < todayStr).length;

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-2 flex-shrink-0 shadow-sm">
        <h1 className="text-lg font-bold text-gray-900 mr-3">Chore Tracker</h1>

        <button
          onClick={prevMonth}
          className="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-100 text-gray-500 text-lg font-light"
        >
          ‹
        </button>
        <span className="text-base font-semibold text-gray-800 w-44 text-center">
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <button
          onClick={nextMonth}
          className="w-8 h-8 flex items-center justify-center rounded hover:bg-gray-100 text-gray-500 text-lg font-light"
        >
          ›
        </button>
        <button
          onClick={goToday}
          className="px-3 py-1 text-xs text-gray-600 border border-gray-200 rounded hover:bg-gray-50 ml-1"
        >
          Today
        </button>

        {overdueCount > 0 && (
          <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-700 text-xs font-semibold rounded-full">
            {overdueCount} overdue
          </span>
        )}

        <div className="flex-1" />

        <button
          onClick={() => setTeamModal(true)}
          className="px-3 py-1.5 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Team{members.length > 0 ? ` (${members.length})` : ''}
        </button>
        <button
          onClick={() => setChoreModal({ chore: null, prefillDate: todayStr })}
          className="px-3 py-1.5 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700"
        >
          + Add Chore
        </button>
      </header>

      {loading ? (
        <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
          Loading…
        </div>
      ) : (
        <Calendar
          year={viewYear}
          month={viewMonth}
          instances={instances}
          today={todayStr}
          onToggle={handleToggle}
          onEdit={chore => setChoreModal({ chore, prefillDate: null })}
          onDayClick={date => setChoreModal({ chore: null, prefillDate: date })}
        />
      )}

      {choreModal && (
        <ChoreModal
          chore={choreModal.chore}
          prefillDate={choreModal.prefillDate}
          members={members}
          onSave={handleSave}
          onClose={() => setChoreModal(null)}
        />
      )}
      {teamModal && (
        <TeamModal
          members={members}
          onUpdate={() => { loadMembers(); loadInstances(); }}
          onClose={() => setTeamModal(false)}
        />
      )}
    </div>
  );
}
