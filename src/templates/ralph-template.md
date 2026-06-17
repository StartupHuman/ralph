# RALPH.md

> Loop engineering file. Ralph reads this to know what to do next.

---

## ACTIVE

*(none)*

---

## NEXT

#### Write unit tests for auth module

**Goal:** Cover login, logout, and token refresh flows with 90%+ branch coverage.

**Context:** Auth module lives in `src/auth/`. Use Vitest. Mock the network layer.

**Blocked by:** nothing

---

#### Set up CI pipeline

**Goal:** GitHub Actions workflow that runs tests and builds on every PR.

**Context:** Use Node 20. Cache node_modules. Fail fast on lint errors.

**Blocked by:** Write unit tests for auth module

---

#### Draft API documentation

**Goal:** OpenAPI 3.0 spec for all public endpoints.

**Context:** Check existing JSDoc in `src/routes/`. Use swagger-autogen or write by hand.

**Blocked by:** nothing

---

## DONE

| Task | Completed At |
|------|--------------|
| Initialize project scaffold | 2024-01-15T09:00:00.000Z |
