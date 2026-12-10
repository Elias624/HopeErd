# Sprint 2 - S2-SM-04: Update velocity and burndown

**Project:** HOPE, Inc. ERP  
**Scrum Master:** Resa Tulauan  
**Sprint:** 2 of 4 (week 4 of 8, due sprint day 8)  
**Sprint dates:** Mon 2026-11-23 to Fri 2026-12-04  
**Sprint goal:** Customer and Product modules work end to end, including soft delete and price history.  
**Task ID:** S2-SM-04  
**Due:** sprint day 8

> Source of truth for tasks and status: the HOPE Sprint Task Plan spreadsheet.
> Statuses were checked against the repository on **2026-12-10** (commit history and merged PRs). Lines marked *(confirm)* need a team member to confirm a detail only they know.

## 4. Velocity and burndown (S2-SM-04)

**Velocity** = tasks (PRs) with status Merged or Done at the end of the sprint.

| Sprint | Planned | Merged / Done | Completion | Notes |
|---|---|---|---|---|
| Sprint 1 | 30 | 7 at sprint end; 13 by 2026-12-10 | 23% (43% now) | DB Admin 6/6 on time; Tester caught up later; Developer 0 |
| Sprint 2 | 30 | 6 at sprint end; 12 by 2026-12-10 | 20% (40% now) | DB Admin 6/6; Tester 6/6 merged after the sprint; Developer and UI/UX 0 |
| Sprint 3 | 30 | 7 so far (day 4) | in progress | DB Admin 6/6 merged on day 2; S3-TST-01 merged |
| Sprint 4 | 30 | | not started | |

**Sprint 2 burndown.** At the end of each sprint day, count the Sprint 2 tasks that are not yet Merged or Done. The ideal line drops 3 tasks per day (30 tasks over 10 days).

| Sprint day | Date | Ideal remaining | Actual remaining |
|---|---|---|
| 0 | 2026-11-20 | 30 | 30 |
| 1 | 11-23 | 27 | 30 |
| 2 | 11-24 | 24 | 30 |
| 3 | 11-25 | 21 | 30 |
| 4 | 11-26 | 18 | 30 |
| 5 | 11-27 | 15 | 30 |
| 6 | 11-30 | 12 | 29 |
| 7 | 12-01 | 9 | 24 |
| 8 | 12-02 | 6 | 24 |
| 9 | 12-03 | 3 | 24 |
| 10 | 12-04 | 0 | 24 |

Reading it: actual above ideal means behind plan, and a flat line means work is stuck (for example in review).

**Reading the Sprint 2 line:** flat at 30 for the first five days, then a drop of 6 in week 4 when the DB Admin's work merged (the 2026-11-28 merge falls on a Saturday, so it counts on day 6). It ends at 24 remaining, well above the ideal 0. The flat start matches the impediment log: developers had no backend and tester work was not merged until 2026-12-10.

**Average velocity so far:** 6.5 tasks per sprint at sprint end (Sprints 1-2). At that rate the remaining Developer backlog (16 carried + 16 planned) cannot be finished by week 8 without cutting scope; see the Sprint 3 carryover decisions (S3-SM-02).
