# ralph

> Loop engineering is replacing yourself as the person who prompts the agent.
> **ralph** is the runtime that does it instead.

You write a `RALPH.md`. Ralph reads it, surfaces what's next, marks what's done, and keeps your loop running without you managing the queue.

---

## Install

```bash
npm install -g ralph-loop
```

## Quick start

```bash
cd your-project
ralph init          # scaffold RALPH.md
ralph status        # see the full picture
ralph next          # get the next task brief
ralph done "auth"   # mark a task done, see what's next
```

---

## The RALPH.md format

```markdown
## ACTIVE

What's running right now (free-form text, or *(none)*).

## NEXT

#### Task title here

**Goal:** One-line goal.

**Context:** Relevant details for the agent or human picking this up.

**Blocked by:** nothing   ← or list blockers: "task A, task B"

## DONE

| Task | Completed At |
|------|--------------|
| Previous task | 2024-01-15T09:00:00.000Z |
```

Tasks with **Blocked by: nothing** are ready to run. Everything else waits.

---

## Commands

### `ralph init`

Scaffold a `RALPH.md` in the current directory.

```bash
ralph init
```

Creates a starter file with example ACTIVE, NEXT, and DONE sections. Exits if `RALPH.md` already exists.

---

### `ralph status`

Print a summary of your current loop state.

```bash
ralph status
```

```
RALPH STATUS
────────────────────────────────────────
ACTIVE:   Working on the deployment pipeline.

NEXT:     3 tasks (2 ready, 1 blocked)
  ✓ Implement OAuth login
  ✓ Write database migrations
  ✗ Deploy to production [blocked: Implement OAuth login, Write database migrations]

DONE:     1 completed
  · Set up project repository (2024-01-10)

Run 'ralph next' to see the next task brief.
```

---

### `ralph next`

Print the full brief for the first unblocked task in NEXT.

```bash
ralph next
```

```
NEXT TASK: Implement OAuth login
──────────────────────────────────────────────────

Goal: Add GitHub OAuth to the web app.

Context: Use Passport.js with the GitHub strategy. Session store is Redis.

Blocked by: nothing

When done: ralph done "Implement OAuth login"
```

---

### `ralph done <task>`

Mark a task as done. Uses case-insensitive substring matching — you don't need the full title.

```bash
ralph done "oauth"
ralph done "Implement OAuth login"
```

Updates `RALPH.md`: removes the task from NEXT, adds it to the DONE table with an ISO timestamp, then prints the next task brief automatically.

---

### `ralph brief <id>`

Print the full brief for a specific task by ID or title substring. Useful when you want to re-read a task without starting it.

```bash
ralph brief "database migrations"
ralph brief "write-database-migrations"   # slug ID also works
```

---

## How the loop works

1. You (or an agent) writes the next batch of tasks into `RALPH.md`.
2. `ralph next` surfaces the first unblocked one.
3. The agent does the work.
4. `ralph done "task"` checks it off and immediately shows what's next.
5. Repeat.

No queue manager. No ticket system. Just a markdown file and a CLI.

---

## Why ralph?

Most agent loops break down at handoff: the human has to re-read context, figure out what's done, decide what's next, and re-prompt. Ralph owns that loop. You write the work into RALPH.md once; ralph runs it until it's done.

---

## License

MIT
