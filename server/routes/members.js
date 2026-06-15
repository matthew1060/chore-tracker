const router = require('express').Router();
const { read, write, nextId } = require('../db');

router.get('/', (req, res) => {
  const { members } = read();
  res.json([...members].sort((a, b) => a.name.localeCompare(b.name)));
});

router.post('/', (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });
  const data    = read();
  const trimmed = name.trim();
  if (data.members.some(m => m.name.toLowerCase() === trimmed.toLowerCase())) {
    return res.status(409).json({ error: 'Name already exists' });
  }
  const member = { id: nextId(data, 'members'), name: trimmed };
  data.members.push(member);
  write(data);
  res.status(201).json(member);
});

router.delete('/:id', (req, res) => {
  const id   = parseInt(req.params.id);
  const data = read();
  data.members = data.members.filter(m => m.id !== id);
  data.chores.forEach(c => { if (c.assignee_id === id) c.assignee_id = null; });
  write(data);
  res.sendStatus(204);
});

module.exports = router;
