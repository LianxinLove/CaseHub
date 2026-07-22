# 医疗 3D 素材与方案评审工作台 - Claude Code Context

## Project Overview

医学病例评审工作台 — 面向医疗团队的专业评审协作工具，支持多学科团队围绕病例的影像资料、3D 模型、诊断方案进行高效评审和协作。

**Tech stack:** React + TypeScript · NestJS · SQLite · Three.js · Vite
**Environment:** Dev (localhost:3000/frontend, localhost:8000/backend)

## Architecture

```
medical-case-review/
├── frontend/              # React + Vite frontend
│   └── src/
│       ├── pages/        # Page components (CaseListPage, CaseDetailPage)
│       ├── components/   # UI components grouped by feature
│       ├── services/     # API client layer
│       ├── stores/       # Zustand state stores
│       ├── types/        # TypeScript type definitions
│       └── utils/        # Helper functions
├── backend/              # NestJS backend
│   └── src/
│       ├── modules/      # Business modules (case, asset, annotation, review)
│       ├── common/       # Shared utilities (filters, interceptors, pipes)
│       ├── config/       # Configuration files
│       └── database/     # SQLite database
├── DEMO SET/             # Sample 3D models (STL format)
├── CLAUDE.md             # This file
├── PRD.md                # Product requirements document
├── TECH_DESIGN.md        # Technical design document
└── AI_USAGE.md           # AI usage documentation
```

## Rules (Never Violate)

- **NEVER** commit `.env` files, API keys, or secrets to Git
- **NEVER** use `npm run build` in development — it conflicts with the dev server
- **NEVER** push to `main` directly — create a branch and open a PR
- **NEVER** modify database migration files manually
- **ALWAYS** run `npm run lint` before committing changes
- **ALWAYS** handle loading and error states in API calls
- **ALWAYS** use TypeScript strict mode — no `any` types
- **ALWAYS** write tests for non-trivial business logic
- **ALL** database queries MUST filter by tenantId in multi-tenant scenarios

## Tech Stack Details

### Frontend
- **Framework:** React 19 + TypeScript 5.7 (strict mode)
- **Build:** Vite 6
- **3D Rendering:** Three.js + @react-three/fiber
- **State Management:** Zustand (global state)
- **API Client:** Axios with interceptors
- **Styling:** Tailwind CSS (utility-first approach)
- **3D Model Support:** STL, GLB, GLTF, OBJ formats

### Backend
- **Framework:** NestJS 11 + TypeScript
- **Database:** SQLite (better-sqlite3) + TypeORM
- **Validation:** class-validator + class-transformer
- **Architecture:** Modular (Controller → Service → Repository pattern)

### 3D Rendering Specifics
- Use STLLoader for `.stl` files
- Use GLTFLoader for `.gltf/.glb` files
- Use OBJLoader for `.obj` files
- Model loading timeout: 15 seconds
- Implement error boundaries for 3D rendering failures

## Development Commands

### Frontend (in `frontend/` directory)
```bash
npm run dev          # Start dev server (port 3000)
npm run build        # Production build
npm run lint         # ESLint + type check
npm run type-check   # TypeScript type checking only
```

### Backend (in `backend/` directory)
```bash
npm run start:dev    # Start dev server with hot reload (port 8000)
npm run build        # Build for production
npm run start        # Run production build
npm run lint         # ESLint + type check
npm run test         # Run unit tests
```

## Coding Conventions

### TypeScript / JavaScript
- **File naming:**
  - Components: `PascalCase.tsx` (e.g., `CaseCard.tsx`)
  - Utilities/Services: `camelCase.ts` (e.g., `apiClient.ts`)
  - Types: `*.types.ts` (e.g., `case.types.ts`)
- **Variable naming:**
  - Components/Classes: `PascalCase`
  - Functions/variables: `camelCase`
  - Constants: `UPPER_SNAKE_CASE`
  - Types/Interfaces: `PascalCase`
- **Import order:** React → External libs → Internal modules → Types
- **Max function length:** 40 lines. Decompose into smaller functions.
- **No `any` types.** Use `unknown` if the type is truly unknowable.
- **Comments explain WHY, not WHAT.** Delete obvious comments.

### React Specific
- Use functional components with hooks. No class components.
- Props must have TypeScript interfaces named `[Component]Props`.
- Custom hooks start with `use`.
- Keep components under 200 lines — extract sub-components.
- All async operations must handle loading and error states.
- Use React Query for server state when implementing data fetching.

### NestJS Specific
- Follow Controller → Service → Repository pattern.
- Controllers handle HTTP concerns only (validation, response format).
- Services contain business logic.
- Repositories handle database access only.
- Use DTOs for all input validation with class-validator.
- Use NestJS built-in pipes and filters consistently.

### 3D / Three.js Specific
- Use @react-three/fiber for React integration.
- Dispose geometries and materials when unmounting to prevent memory leaks.
- Use `Suspense` boundary for async model loading.
- Implement loading states for 3D assets (progress indicators).
- Handle 3D-specific errors (format unsupported, file corrupted, timeout).

## API Design

- **Base URL:** `/api/v1`
- **Response format:**
  ```typescript
  interface ApiResponse<T> {
    success: true;
    data: T;
    message?: string;
    timestamp: string;
  }

  interface ApiError {
    success: false;
    error: {
      code: string;
      message: string;
      details?: any;
    };
    timestamp: string;
  }
  ```
- **RESTful conventions:**
  - GET: Retrieve resources
  - POST: Create resources
  - PUT/PATCH: Update resources
  - DELETE: Remove resources
- All endpoints return consistent response structure.
- All error responses include error codes for client handling.

## Git Conventions

- **Commit format:** `type: short description`
  - Types: `feat` | `fix` | `refactor` | `docs` | `test` | `chore`
  - Example: `feat: add 3D model annotation feature`
- **Branch naming:** `feature/description` or `fix/description`
- Always run `npm run lint` before committing
- Commit related changes together — one logical change per commit
- Include issue/ticket number in commit message if applicable

## Testing Strategy

- **Unit tests:** Test individual functions and components in isolation
- **Integration tests:** Test API endpoints and database interactions
- **E2E tests:** Test critical user flows (case creation, asset upload, 3D viewing)
- **3D rendering tests:** Verify model loading for all supported formats
- **Error handling tests:** Ensure graceful degradation for failures

## Error Handling

- **Frontend:**
  - Use ErrorBoundary component to catch React errors
  - Display user-friendly error messages
  - Log errors to console (with relevant context)
  - Implement retry logic for failed API calls
- **Backend:**
  - Use NestJS exception filters for consistent error responses
  - Log all errors with sufficient context
  - Return appropriate HTTP status codes
  - Never expose internal errors to API responses

## Key Files Reference

- `CLAUDE.md` — This file, Claude Code context
- `PRD.md` — Product requirements document
- `TECH_DESIGN.md` — Technical design and architecture
- `AI_USAGE.md` — AI tools usage documentation
- `frontend/src/services/apiClient.ts` — Axios instance with interceptors
- `backend/src/main.ts` — NestJS application entry point
- `backend/src/database/` — SQLite database files

## Off-Limits (Do Not Touch)

- `node_modules/` — Never modify dependency files
- `backend/src/database/migrations/` — Never manually edit migration files
- `.env` and `.env.local` — Never commit environment files
- Any compiled build artifacts (`dist/`, `build/`)
- `DEMO SET/` — Sample assets, reference only

## Medical Domain Considerations

- **Patient data privacy:** Always use anonymized/de-identified data
- **Medical context:** This is a prototype for demonstration purposes only
- **Not for clinical use:** The system is NOT intended for actual medical diagnosis or treatment decisions
- **Data accuracy:** Display clear warnings when using mock/sample data
- **3D models:** Medical models require careful handling of coordinate systems and orientations

## Current Work Context

*Update this section at the start of each working session*

Working on: [Feature name]
Status: [In progress / Testing / Ready for review]
Known blockers: [Any current issues]

---

*This CLAUDE.md follows the best practices template from 2026. See: https://www.heyuan110.com/posts/ai/2026-02-28-claude-code-claudemd-guide/ and https://blink.new/blog/claude-md-best-practices*

*Sources:*
- [CLAUDE.md Guide: Give AI Perfect Project Context Every Time](https://www.heyuan110.com/posts/ai/2026-02-28-claude-code-claudemd-guide/)
- [CLAUDE.md Best Practices: The 10-Section Template](https://blink.new/blog/claude-md-best-practices)
- [Tips for developing large projects with Claude Code](https://www.reddit.com/r/ClaudeAI/comments/1ljv2kz/tips_for-developing-large-projects-with-claude/)
