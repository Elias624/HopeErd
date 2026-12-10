# HOPE, Inc. ERP – Team Working Agreement, Definition of Done and Role Guide (S1-SM-03)

**Scrum Master:** Resa Tulauan
**Team:** Resa Tulauan, Rhian Burasca, Katrice Bughaw, Archie Deloya, Cassandra Garbosa
**Project length:** 4 sprints × 2 weeks (8 weeks)
**Agreed on:** ____ (fill in the date the team accepts this file)

## 1. Working agreement

**Communication**
- The team group chat is the main channel. Reply within the same day on school days.
- Anyone blocked for more than one day logs it as an Impediment issue and tags the Scrum Master.
- Decisions made in chat are copied into the sprint file's "Decisions" table.

**Meetings**
- Sprint planning on day 1, mid-sprint check on day 5, review and retrospective on day 10.
- Short stand-up (in chat is fine) on the other days: what I did, what I'll do, what blocks me.
- If you can't attend, post your update before the meeting.

**GitHub workflow**
- One task from the Task Plan = one branch = one pull request.
- Branch name: `s2-dev-03-customer-soft-delete`. PR title: `[S2-DEV-03] Customer soft delete and restore`.
- No direct commits to `main`. Every PR needs one approval from someone other than the author.
- Reviews are done within one school day of being requested.
- Use the PR template and fill in every section.
- All database changes go into `migrations/` as the next numbered file (007, 008, …).
- Never commit `.env`, passwords or real personal data.

**Task Plan**
- The Task Plan spreadsheet is the source of truth. Update your own Status and PR link the same day your PR is opened and merged.
- Status words: Not started, In progress, In review, Merged. Use **Merged** for every role (including Scrum Master and UI/UX) so the Summary sheet counts them.

**Respect**
- Critique the work, not the person. Ask for help early; offering help is expected.

## 2. Definition of Done

A task is Done (Merged) only when all of these are true:

1. The acceptance criteria in the task card are met.
2. The work is in a PR that uses the template and covers one task.
3. A teammate reviewed and approved it, and the PR is merged into `main`.
4. It runs on a clean machine by following the README (migrations apply, pages open).
5. Code and SQL changes have been tested, and the Tester has test cases for them.
6. No secrets are committed.
7. The Task Plan shows Merged with the PR link.

For documents (Scrum Master, UI/UX, test plans), Done means the file is filled in with real content, not an empty template, and merged by PR.

## 3. Role guide

| Role | Member(s) | Owns | Hands off to |
|---|---|---|---|
| Scrum Master | Resa Tulauan | Planning, board, meetings, impediment log, velocity, review and retro reports, repo rules | Whole team |
| Developer | Rhian Burasca, Katrice Bughaw | Backend API, sessions, permission checks, screens wired to the database | Tester |
| DB Admin | Archie Deloya | Migrations, seed and demo data, views, constraints, audit trail, backup | Developers, Tester |
| Tester | Cassandra Garbosa | Test plan, test cases, permission matrix, smoke and regression tests, bug reports | Developers (bugs) |
| UI/UX Designer | Resa Tulauan, Katrice Bughaw, Rhian Burasca | Design system, wireframes, hi-fi mockups, handoff notes, usability review | Developers |

**Scrum Master does not** assign technical solutions; the team decides how. The Scrum Master removes blockers and keeps the process visible.

## 4. Sign-off

| Member | Agreed (initials) | Date |
|---|---|---|
| Resa Tulauan | | |
| Rhian Burasca | | |
| Katrice Bughaw | | |
| Archie Deloya | | |
| Cassandra Garbosa | | |
