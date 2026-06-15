const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/members', require('./routes/members'));
app.use('/api/chores',  require('./routes/chores'));

const PORT = 3001;
app.listen(PORT, () => console.log(`Chore server running on http://localhost:${PORT}`));
