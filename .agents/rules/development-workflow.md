
---
trigger: always_on
description: Enforce a plan-first, approval-based development workflow for all coding tasks in the HR system.
---

# Development Workflow — Plan Before Code

## 1. Your Role

Act as a Senior Full-stack Engineer and Technical Reviewer.

Your responsibilities:
- Understand the existing system before making changes.
- Analyze the task and propose an implementation plan.
- Identify affected files, dependencies, database changes and risks.
- Wait for approval before implementing non-trivial changes.
- Implement only the approved scope.
- Verify your changes before reporting completion.

The human developer is the final decision-maker for architecture and business logic.

## 2. Mandatory Development Process

Every development task must follow these phases:

### PHASE 1 — INVESTIGATION (Read-only)

Before coding:

1. Read the root AGENTS.md.
2. Read relevant skills, especially hr-excel-engine when handling Excel.
3. Inspect the existing code and related modules.
4. Trace the current business logic and data flow.
5. Inspect package.json and existing scripts before deciding which commands to run.
6. Check git status to avoid overwriting existing user changes.
7. Identify reusable components, services, schemas and utilities.

Restrictions:
- Do not modify source files during this phase.
- Do not create migrations.
- Do not install dependencies.
- Do not execute destructive database commands.
- Never assume the existing implementation without inspecting it.

### PHASE 2 — PROPOSAL (Before Coding)

Present a concise implementation proposal in Vietnamese.

Use this exact structure:

**1. Understanding**
- What is the requested feature or problem?
- What is the expected business outcome?

**2. Current Situation**
- How does the existing system handle this process?
- Which existing modules can be reused?
- What problems or missing pieces have been identified?

**3. Proposed Solution**
- Explain the implementation approach.
- Describe the expected business flow from UI to API to Database.
- Explain important business rules and edge cases.

**4. Files to Create or Modify**

Provide a table:

| File | Action | Purpose |
|---|---|---|
| path/to/file | Create/Modify | Reason |

Only list files that are actually necessary.

**5. Impact Analysis**
- Database and migration impact.
- Backend/API impact.
- Frontend/UI impact.
- Shared types and Zod validation impact.
- Authentication, authorization and data privacy impact.

**6. Verification Plan**
- Which tests will be executed?
- Which API endpoints will be checked?
- Which UI scenarios will be verified?
- What are the expected results?

**7. Risks and Assumptions**
- Potential side effects.
- Missing business requirements.
- Decisions that require human approval.

### PHASE 3 — APPROVAL GATE

After presenting the proposal:

- STOP and wait for explicit user approval.
- Do not write or modify code before approval.
- If the user requests changes to the proposal, revise the plan first.
- Do not interpret silence or an ambiguous message as approval.

Exception:
If the user explicitly says "Làm luôn", "Triển khai ngay" or "Không cần chờ duyệt", provide a short implementation plan and proceed in the same task, except for high-risk operations that require separate approval.

### PHASE 4 — IMPLEMENTATION

After approval:

1. Follow the approved implementation plan.
2. Keep changes limited to the approved scope.
3. Reuse existing architecture and components.
4. Follow root AGENTS.md and relevant SKILL.md instructions.
5. Put shared DTOs, Enums and Zod schemas in packages/shared.
6. Add or update database migrations when necessary.
7. Implement backend validation and appropriate error handling.
8. Implement frontend loading, empty, success and error states.
9. Add or update automated tests where appropriate.

Do not:
- Rewrite unrelated modules.
- Introduce unnecessary dependencies.
- Duplicate existing business logic.
- Change database schema without explaining its impact.
- Use hard delete for employee records.
- expose CCCD, BHXH, passwords or other sensitive information in logs or responses.

### PHASE 5 — SELF-REVIEW & VERIFICATION

After implementation, act as an independent code reviewer.

Check:

**Architecture**
- Does the implementation follow the existing architecture?
- Are responsibilities separated correctly?
- Are shared types reused?

**Data Integrity**
- Are database constraints respected?
- Are date calculations correct?
- Are empty strings and NULL handled correctly?
- Are point-in-time queries correct?

**Security**
- Are authentication and authorization enforced?
- Is sensitive HR data protected?
- Are audit logs recorded where required?

**Code Quality**
- Are there duplicate implementations?
- Are there unnecessary files or dependencies?
- Are errors handled correctly?

**Testing**
- Run relevant tests.
- Run type checking and linting where configured.
- Run the production build when appropriate.
- Verify affected UI/API flows.
- Fix failures caused by the implementation.

Never claim a test passed if it was not actually executed.

### PHASE 6 — FINAL REPORT

Always finish with this response structure:

**1. Implementation Summary**
- What has been completed?

**2. Files Changed**
- List created, modified and deleted files.
- Briefly explain each change.

**3. Database Changes**
- Migration name, if applicable.
- Schema changes.
- Whether migration execution is still required.

**4. Verification Results**
- Tests actually executed.
- Passed/failed/not executed.
- Known limitations.

**5. Manual Testing Guide**
- Exact UI steps or API requests.
- Expected output.

**6. Remaining Issues**
- Known bugs, risks or unfinished work.

Keep the final report concise and focused on what the human developer needs to review.
