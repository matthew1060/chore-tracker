const { parseISO, addDays, getDay, format } = require('date-fns');

function generateInstances(chores, from, to) {
  const fromDate = parseISO(from);
  const toDate   = parseISO(to);
  const instances = [];

  for (const chore of chores) {
    const startDate = parseISO(chore.start_date);

    if (chore.recurrence === 'none') {
      if (chore.start_date >= from && chore.start_date <= to) {
        instances.push(makeInstance(chore, chore.start_date));
      }
      continue;
    }

    let cursor = fromDate < startDate ? startDate : fromDate;
    const startWeekday = getDay(startDate);

    while (cursor <= toDate) {
      let hits = false;
      if (chore.recurrence === 'daily') {
        hits = true;
      } else if (chore.recurrence === 'weekly') {
        hits = getDay(cursor) === startWeekday;
      }

      if (hits) {
        instances.push(makeInstance(chore, format(cursor, 'yyyy-MM-dd')));
      }
      cursor = addDays(cursor, 1);
    }
  }

  return instances;
}

function makeInstance(chore, due_date) {
  return {
    chore_id:      chore.id,
    title:         chore.title,
    assignee_id:   chore.assignee_id,
    assignee_name: chore.assignee_name ?? null,
    start_date:    chore.start_date,
    recurrence:    chore.recurrence,
    due_date,
  };
}

module.exports = { generateInstances };
