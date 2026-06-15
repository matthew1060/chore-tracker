const router = require('express').Router();
const { read, write, nextId } = require('../db');
const { generateInstances } = require('../lib/recurrence');

const DATE_RE          = /^\d{4}-\d{2}-\d{2}$/;
const VALID_RECURRENCE = ['none', 'daily', 'weekly'];

router.get('/instances', (req, res) => {
  const { from, to } = req.query;
  if (!from || !to)                           return res.status(400).json({ error: 'from and to are required' });
  if (!DATE_RE.test(from) || !DATE_RE.test(to)) return res.status(400).json({ error: 'from and to must be YYYY-MM-DD' });

  const data      = read();
  const memberMap = Object.fromEntries(data.members.map(m => [m.id, m.name]));
  const chores    = data.chores.map(c => ({
    ...c,
    assignee_name: c.assignee_id != null ? (memberMap[c.assignee_id] ?? null) : null,
  }));

  const rawInstances = generateInstances(chores, from, to);

  const doneSet = new Set(
    data.completions
      .filter(c => c.due_date >= from && c.due_date <= to)
      .map(c => `${c.chore_id}|${c.due_date}`)
  );

  const result = rawInstances
    .map(inst => ({ ...inst, completed: doneSet.has(`${inst.chore_id}|${inst.due_date}`) }))
    .sort((a, b) => {
      if (a.due_date !== b.due_date) return a.due_date < b.due_date ? -1 : 1;
      return a.title.localeCompare(b.title);
    });

  res.json(result);
});

router.post('/', (req, res) => {
  const { title, start_date, assignee_id = null, recurrence = 'none' } = req.body;
  if (!title || !title.trim())              return res.status(400).json({ error: 'Title is required' });
  if (!start_date || !DATE_RE.test(start_date)) return res.status(400).json({ error: 'start_date must be YYYY-MM-DD' });
  if (!VALID_RECURRENCE.includes(recurrence))   return res.status(400).json({ error: 'Invalid recurrence' });

  const data  = read();
  const chore = {
    id:          nextId(data, 'chores'),
    title:       title.trim(),
    assignee_id: assignee_id || null,
    start_date,
    recurrence,
    created_at:  new Date().toISOString().slice(0, 10),
  };
  data.chores.push(chore);
  write(data);
  res.status(201).json(chore);
});

router.put('/:id', (req, res) => {
  const id   = parseInt(req.params.id);
  const data = read();
  const idx  = data.chores.findIndex(c => c.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Chore not found' });

  const existing  = data.chores[idx];
  const title       = req.body.title      !== undefined ? req.body.title.trim()           : existing.title;
  const start_date  = req.body.start_date !== undefined ? req.body.start_date              : existing.start_date;
  const assignee_id = req.body.assignee_id !== undefined ? (req.body.assignee_id || null)  : existing.assignee_id;
  const recurrence  = req.body.recurrence  !== undefined ? req.body.recurrence             : existing.recurrence;

  if (!title)                               return res.status(400).json({ error: 'Title is required' });
  if (!VALID_RECURRENCE.includes(recurrence)) return res.status(400).json({ error: 'Invalid recurrence' });

  data.chores[idx] = { ...existing, title, start_date, assignee_id, recurrence };
  write(data);
  res.json(data.chores[idx]);
});

router.delete('/:id', (req, res) => {
  const id   = parseInt(req.params.id);
  const data = read();
  data.chores      = data.chores.filter(c => c.id !== id);
  data.completions = data.completions.filter(c => c.chore_id !== id);
  write(data);
  res.sendStatus(204);
});

router.post('/:id/complete', (req, res) => {
  const chore_id = parseInt(req.params.id);
  const { date } = req.body;
  if (!date || !DATE_RE.test(date)) return res.status(400).json({ error: 'date must be YYYY-MM-DD' });

  const data   = read();
  const exists = data.completions.some(c => c.chore_id === chore_id && c.due_date === date);
  if (!exists) {
    data.completions.push({
      id:           nextId(data, 'completions'),
      chore_id,
      due_date:     date,
      completed_at: new Date().toISOString(),
    });
    write(data);
  }
  res.json({ completed: true });
});

router.delete('/:id/complete/:date', (req, res) => {
  const chore_id = parseInt(req.params.id);
  const { date } = req.params;
  const data     = read();
  data.completions = data.completions.filter(
    c => !(c.chore_id === chore_id && c.due_date === date)
  );
  write(data);
  res.sendStatus(204);
});

module.exports = router;
