# Sprint 1 - S1-SM-01: Repo setup: branch protection, PR and issue templates

**Project:** HOPE, Inc. ERP  
**Scrum Master:** Resa Tulauan  
**Sprint:** 1 of 4 (weeks 1-2 of 8, sprint days 1-10)  
**Sprint dates:** Mon 2026-11-09 to Fri 2026-11-20  
**Task ID:** S1-SM-01  
**Due:** sprint day 1  
**Sprint goal:** Users can register, be approved, sign in, and be managed with per-action rights (User Management module).

> Source of truth for tasks and status: the HOPE Sprint Task Plan spreadsheet. Statuses below were checked against the repository on **2026-12-10** (commit history and merged PRs). Lines marked *(confirm)* need a team member to confirm a detail only they know.

## 1. Repo setup: branch protection, PR and issue templates (S1-SM-01)

Files added in the repository root:

- [x] `.github/PULL_REQUEST_TEMPLATE.md` (task ID, test steps, evidence, Definition of Done checklist)
- [x] `.github/ISSUE_TEMPLATE/user-story.md`, `bug-report.md`, `impediment.md`
- [x] `team-working-agreement.md` with naming rules and review rules

Done in GitHub **Settings** by the repo owner (cannot be done through a file):

- [x] Default branch is `main`
- [ ] Settings > Branches > Add branch protection rule for `main`:
  - [ ] Require a pull request before merging, with at least 1 approval
  - [ ] Dismiss stale approvals when new commits are pushed
  - [ ] Require conversation resolution before merging
  - [ ] Do not allow bypassing the above settings (blocks direct pushes, including the owner)
- [ ] Settings > General > Automatically delete head branches
- [ ] Labels: `sprint-1` to `sprint-4`; `dev`, `dba`, `tester`, `uiux`, `sm`; `story`, `bug`, `impediment`
- [ ] Milestones Sprint 1 to Sprint 4 with the due dates in section 2
- [x] All five team members are collaborators (each has committed or merged to the repo)

**Why it matters:** the history shows direct commits to `main` (for example "Add files via upload", "Update README for superadmin password instructions") and many PRs merged by their own author. Branch protection stops both.

**Naming rules**

- Branch: `s1-dev-03-login-logout`
- PR title: `[S1-DEV-03] Login and logout with session handling`
- One task = one PR
