# Sprint 3 - S3-SM-02: Re-prioritize any Sprint 2 carryover

**Project:** HOPE, Inc. ERP  
**Scrum Master:** Resa Tulauan  
**Sprint:** 3 of 4 (week 5 of 8, due sprint day 3)  
**Sprint dates:** Mon 2026-12-07 to Fri 2026-12-18  
**Sprint goal:** Human Resources module works: departments, jobs, employees, job history and a profile timeline.  
**Task ID:** S3-SM-02  
**Due:** sprint day 3

> Source of truth for tasks and status: the HOPE Sprint Task Plan spreadsheet.
> Statuses were checked against the repository on **2026-12-11** (sprint day 5) using the commit history and merged PRs. Lines marked *(confirm)* need a team member to confirm a detail only they know.

## 2. Re-prioritize Sprint 2 carryover (S3-SM-02)

List every Sprint 2 task not Merged or Done. Decide each one by day 3.

**Prioritization rule:** first finish anything that Sprint 3 or Sprint 4 depends on (rights checks, customer and product data, price history). Then finish items needed for the final demo. Anything else is dropped or shortened, and the decision is written down.

| Task ID | What is left | Needed by (S3 / S4 / demo) | Priority (Must / Should / Could) | Decision (finish in S3 / drop / move) | Owner | New due day |
|---|---|---|---|---|---|---|
| S1-DEV-01, 03 | API scaffold, DB connection, login/logout with sessions and hashing | S3, S4, demo | Must | Finish in S3 | Rhian Burasca | 3 |
| S1-DEV-08 | Server-side permission check and tiles by rights | S3, S4, demo | Must | Finish in S3 | Rhian Burasca | 5 |
| S2-DEV-01, 02, 04, 05 | Connect customer and product list and forms to the API | S4 Sales needs customers and products | Must | Finish in S3 | Rhian Burasca, Katrice Bughaw | 7 |
| S2-DEV-03, 06 | Soft delete and restore (BUG-011, BUG-012) | Demo, S4 | Must | Finish in S3 | Rhian Burasca, Katrice Bughaw | 7 |
| S2-DEV-07, 08 | Price delete, current price from `product_current_price`, rights on buttons (BUG-014, BUG-015) | S4 Sales line prices | Must | Finish in S3 | Rhian Burasca, Katrice Bughaw | 8 |
| S1-DEV-02, 06 | Register as pending, superadmin approval | Demo | Should | Finish in S3 if the scaffold lands by day 3, else S4 week 7 | Rhian Burasca | 9 |
| S1-DEV-05, 07 | User Management screen, Rights dialog | Demo | Should | Move to S4 week 7 | Rhian Burasca | S4 day 3 |
| S1-DEV-04 | Emailed reset token | Demo | Could | Move to S4; show the token on screen if email is not ready | Rhian Burasca | S4 day 5 |
| S2-UIX-01 to 05 | Wireframes, mockups, states, usability review | Developers | Could | Drop as separate PRs if the Figma file already covers them; link it in each card | Katrice Bughaw | 5 |

**Decision summary (2026-12-09, day 3):** 7 Must items stay in Sprint 3 because Sales and the final demo depend on them. 3 Should items depend on the API landing by day 3. Emailed reset and the separate UI/UX PRs are reduced. *(Confirm these with the team; owners and days are proposals from the Scrum Master.)*

**Status on day 5 (2026-12-11):** the API scaffold has not landed, so the Should items move to Sprint 4 week 7.
