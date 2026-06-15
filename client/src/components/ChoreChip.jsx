import React from 'react';

function chipClass(chore, today) {
  const base = 'flex items-center gap-1 rounded px-1.5 py-0.5 text-xs mb-0.5 w-full';
  if (chore.completed)            return `${base} bg-gray-100 text-gray-400`;
  if (chore.due_date < today)     return `${base} bg-red-100 text-red-700 border border-red-300`;
  if (chore.due_date === today)   return `${base} bg-amber-100 text-amber-800 border border-amber-300`;
  return `${base} bg-blue-50 text-blue-800`;
}

export default function ChoreChip({ chore, today, onToggle, onEdit }) {
  const initial = chore.assignee_name ? chore.assignee_name[0].toUpperCase() : '?';

  return (
    <div className={chipClass(chore, today)}>
      <input
        type="checkbox"
        checked={chore.completed}
        onChange={() => onToggle(chore)}
        onClick={e => e.stopPropagation()}
        className="flex-shrink-0 cursor-pointer"
      />
      <span
        className={`flex-1 truncate cursor-pointer ${chore.completed ? 'line-through' : ''}`}
        onDoubleClick={() => onEdit(chore)}
        title={`${chore.title}${chore.assignee_name ? ` — ${chore.assignee_name}` : ''} (double-click to edit)`}
      >
        {chore.title}
      </span>
      <span
        className="flex-shrink-0 w-4 h-4 rounded-full bg-white bg-opacity-60 text-xs flex items-center justify-center font-semibold"
        title={chore.assignee_name || 'Unassigned'}
      >
        {initial}
      </span>
    </div>
  );
}
