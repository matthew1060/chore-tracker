# Chore Tracker

Office chore management app. Team members view and complete chores on a monthly calendar. Chores can be one-time or recurring (daily/weekly), assigned to named team members, and marked done per occurrence.

## Tech Stack

**Client** — React 18, Vite, Tailwind CSS, date-fns (`client/`)  
**Server** — Node.js, Express, date-fns (`server/`)  
**Storage** — Plain JSON file at `data/chores.json` (no database; better-sqlite3 requires Visual Studio build tools which aren't installed)

## Key Directories

| Path | Purpose |
|------|---------|
| `server/db.js` | Read/write/nextId helpers — the only file that touches `data/chores.json` |
| `server/lib/recurrence.js` | Pure function that expands chore rules into dated instances for a range |
| `server/routes/chores.js` | All chore endpoints including `/instances` and `/complete` |
| `server/routes/members.js` | Team member CRUD |
| `client/src/api.js` | Single fetch wrapper — every component talks to the server through this |
| `client/src/components/App.jsx` | Owns all shared state; passes data down and callbacks up |
| `client/src/components/Calendar.jsx` | 6×7 month grid built with date-fns |
| `client/src/components/ChoreChip.jsx` | Single chore tile with color-coded status |

## Commands

```bash
# Install everything (first time)
npm install && npm install --prefix server && npm install --prefix client

# Run both servers (Express :3001 + Vite :5173)
npm run dev

# Production build (client only)
npm run build --prefix client
```

No test suite exists yet.

## Data Shape

`data/chores.json` holds three collections and a sequence counter:
- `members[]` — `{ id, name }`
- `chores[]` — `{ id, title, assignee_id, start_date, recurrence, created_at }`
- `completions[]` — `{ id, chore_id, due_date, completed_at }`
- `_seq` — auto-increment counters per collection

All dates are stored and compared as ISO `YYYY-MM-DD` strings.

## Additional Documentation

Check these when the work involves the relevant area:

- `.claude/docs/architectural_patterns.md` — recurring patterns across the codebase: read-modify-write, callback refresh, error shape, instance generation model, etc.
