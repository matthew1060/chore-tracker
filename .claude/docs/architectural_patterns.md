# Architectural Patterns

Patterns that appear in multiple files. Follow these when adding features.

---

## Read-Modify-Write (all server mutations)

Every write operation follows the same three-step sequence — there are no partial updates:

```
const data = read();          // load full JSON into memory
// ...mutate data in place...
write(data);                  // atomically replace file
```

`write()` uses a temp-file rename (`chores.json.tmp` → `chores.json`) so the file is never half-written. Seen in: `server/routes/members.js:17-20`, `server/routes/chores.js:44-55`, `server/routes/chores.js:87-104`.

---

## Singleton Data Module

Both route files `require('../db')` directly — the data layer is not injected or passed in. The module exports exactly three functions used by every route: `read`, `write`, `nextId`.

`nextId(data, table)` mutates `data._seq[table]` in memory; the caller is responsible for persisting it via `write(data)`. Seen in: `server/db.js:23-27`, `server/routes/chores.js:2`, `server/routes/members.js:2`.

---

## Cascade Delete via Manual Filter

SQLite cascade semantics are replicated manually in JavaScript. When a parent record is deleted, the route handler filters out all children in the same `read`→mutate→`write` transaction.

- Delete chore → also filter `data.completions` where `chore_id` matches (`server/routes/chores.js:78-85`)
- Delete member → also null out `assignee_id` on any chore that referenced them (`server/routes/members.js:23-29`)

---

## Computed Instances (Virtual Records)

Chores are stored as *rules* (start date + recurrence type). There are no pre-generated occurrence rows. When the client requests a date range, `generateInstances()` walks each day in the range and emits an instance object for every chore that falls on that day.

Completion state is attached afterward by building a `Set<"chore_id|due_date">` and doing an O(1) lookup per instance. The key format `"${chore_id}|${due_date}"` appears in both `server/routes/chores.js:22-26` and the completion write path.

The pure expansion function lives in `server/lib/recurrence.js:3-37` so it can be tested without Express.

---

## Inline Guard Clause Validation

Route handlers validate at the top using early returns. The pattern is always:

```
if (bad condition) return res.status(4xx).json({ error: '...' });
```

All error responses use the same shape `{ error: string }`. The client's `request()` function in `client/src/api.js:10-11` extracts `err.error` and throws it as an `Error`, so components receive a plain message string.

---

## Callback-Based State Refresh

Components never manage server state directly. After any mutation (create/update/delete/toggle), a component calls a callback (`onSave`, `onUpdate`) that triggers the parent to re-fetch from the server.

`App.jsx` owns `instances` and `members`. It passes `loadInstances` and `loadMembers` (both `useCallback`) as the refresh callbacks. No optimistic updates; every mutation causes a full refetch of the affected collection. Seen in: `client/src/components/App.jsx:77-80`, `ChoreModal.jsx:33`, `TeamModal.jsx:17`.

---

## `today` as a Passed String Prop

The current date is computed once at the App level as a `YYYY-MM-DD` string and passed down as a prop named `today`. Components do not call `new Date()` themselves.

All date comparisons are plain string comparisons (`<`, `===`) which work correctly because ISO date strings sort lexicographically. Seen in: `client/src/components/App.jsx:15`, `Calendar.jsx:7`, `ChoreChip.jsx:3-8`.

---

## Tailwind Conditional Classes via Array Join

Multi-condition class strings are built as an array of strings and joined with `' '`:

```jsx
className={[
  'base-classes',
  condition ? 'conditional-class' : '',
].join(' ')}
```

This produces an occasional extra space but Tailwind ignores it. Seen in: `client/src/components/Calendar.jsx:35-39`, `Calendar.jsx:42-47`.

The alternative pattern for simpler 2-state cases uses a template literal with a ternary inline (e.g. `ChoreChip.jsx:24`).
