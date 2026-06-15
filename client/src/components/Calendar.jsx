import React from 'react';
import { addDays, getDay, format, isSameMonth } from 'date-fns';
import ChoreChip from './ChoreChip';

const DAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Calendar({ year, month, instances, today, onToggle, onEdit, onDayClick }) {
  const monthStart = new Date(year, month, 1);
  const gridStart  = addDays(monthStart, -getDay(monthStart));

  const cells = Array.from({ length: 42 }, (_, i) => {
    const date    = addDays(gridStart, i);
    const dateStr = format(date, 'yyyy-MM-dd');
    return {
      date,
      dateStr,
      isCurrentMonth: isSameMonth(date, monthStart),
      chores: instances.filter(inst => inst.due_date === dateStr),
    };
  });

  return (
    <div className="flex-1 flex flex-col overflow-auto">
      <div className="grid grid-cols-7 border-b border-gray-200 flex-shrink-0">
        {DAY_HEADERS.map(d => (
          <div key={d} className="py-2 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 flex-1" style={{ gridAutoRows: 'minmax(110px, 1fr)' }}>
        {cells.map(cell => (
          <div
            key={cell.dateStr}
            className={[
              'border-b border-r border-gray-100 p-1',
              cell.isCurrentMonth ? 'bg-white' : 'bg-gray-50',
              cell.dateStr === today ? 'ring-2 ring-inset ring-amber-400' : '',
            ].join(' ')}
          >
            <div
              className={[
                'text-xs font-medium mb-1 w-6 h-6 flex items-center justify-center rounded-full cursor-pointer select-none',
                cell.dateStr === today
                  ? 'bg-amber-400 text-white'
                  : cell.isCurrentMonth ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-300',
              ].join(' ')}
              onClick={() => onDayClick(cell.dateStr)}
              title="Click to add chore on this day"
            >
              {cell.date.getDate()}
            </div>
            {cell.chores.map(chore => (
              <ChoreChip
                key={`${chore.chore_id}|${chore.due_date}`}
                chore={chore}
                today={today}
                onToggle={onToggle}
                onEdit={onEdit}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
