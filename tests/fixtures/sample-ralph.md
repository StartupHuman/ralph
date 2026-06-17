# RALPH.md

> Sample fixture for testing.

---

## ACTIVE

Working on the deployment pipeline. Currently pushing to staging and watching logs.

---

## NEXT

#### Implement OAuth login

**Goal:** Add GitHub OAuth to the web app. Users should land on dashboard after auth.

**Context:** Use Passport.js with the GitHub strategy. Session store is Redis.

**Blocked by:** nothing

---

#### Write database migrations

**Goal:** Create migration files for the new `users` and `sessions` tables.

**Context:** Using Knex.js. Migration dir is `db/migrations/`.

**Blocked by:** nothing

---

#### Deploy to production

**Goal:** Push the release build to production after staging is green.

**Context:** Use the deployment script at `scripts/deploy.sh`. Requires 2FA token.

**Blocked by:** Implement OAuth login, Write database migrations

---

## DONE

| Task | Completed At |
|------|--------------|
| Set up project repository | 2024-01-10T08:00:00.000Z |
