# InterviewSync

InterviewSync is a production-oriented full stack technical interview platform for running live coding interviews with candidates. It combines scheduling, JWT auth, role-based dashboards, real-time collaborative interview rooms, AI-assisted interviewing, evaluations, notifications, session playback, and deployment tooling in a single monorepo.

## Stack

- Frontend: React, Vite, Tailwind CSS, Redux Toolkit, React Router, Socket.io client, Monaco Editor
- Backend: Node.js, Express, Socket.io, MongoDB, Mongoose, JWT, bcrypt
- Security: Helmet, rate limiting, Mongo sanitization, XSS sanitization, HPP
- DevOps: Docker, Docker Compose, ESLint, Prettier, environment templates

## Monorepo Layout

```text
backend/
  src/
    config/
    constants/
    controllers/
    middleware/
    models/
    routes/
    services/
    sockets/
    utils/
    validators/
frontend/
  src/
    app/
    components/
    hooks/
    layouts/
    pages/
    services/
    store/
    styles/
docs/
  API.md
  ENVIRONMENT.md
```

## Core Features

- Candidate, interviewer, and admin authentication with JWT + refresh tokens
- Role-based dashboards for candidates, recruiters/interviewers, and admins
- Interview scheduling with room creation, invitation links, and reminder notifications
- Real-time interview room with WebRTC signaling, live chat, shared code editor, whiteboard, and timer sync
- External code execution integration via a Piston-compatible runner
- OpenAI-powered question generation, hints, and code analysis with graceful fallbacks
- Evaluation workflow with rubric scoring, notes, and feedback visibility
- Session persistence for chat logs, code snapshots, whiteboard events, and recording metadata
- Public coding practice mode
- Dark mode UI and deployment-ready frontend/backend configs

## Quick Start

### 1. Install dependencies

```bash
npm install
npm install --workspace backend
npm install --workspace frontend
```

### 2. Configure environment files

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Update secrets and service endpoints before running in production. See [docs/ENVIRONMENT.md](/c:/Personal/interviewsync/docs/ENVIRONMENT.md).

### 3. Start MongoDB

Use a local MongoDB instance, MongoDB Atlas, or Docker Compose:

```bash
docker compose up mongodb
```

### 4. Run the app

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5050/api`

## Scripts

- Root: `npm run dev`, `npm run build`, `npm run lint`, `npm run format`
- Backend: `npm run dev --workspace backend`, `npm run start --workspace backend`
- Frontend: `npm run dev --workspace frontend`, `npm run build --workspace frontend`

## Deployment

- Frontend: Vercel or any static host using `frontend/vercel.json` or the Docker image
- Backend: Render, Railway, AWS ECS/App Runner, or Docker-based hosting
- Database: MongoDB Atlas
- Code runner: configure `CODE_RUNNER_URL` to a Piston-compatible execution service
- AI: configure `OPENAI_API_KEY` and `OPENAI_MODEL`

## Docs

- API reference: [docs/API.md](/c:/Personal/interviewsync/docs/API.md)
- Environment guide: [docs/ENVIRONMENT.md](/c:/Personal/interviewsync/docs/ENVIRONMENT.md)

## Notes

- Candidate invite flow supports pre-creating invited candidate accounts; the candidate can then register using the same email address to activate access.
- Media recording stores upload metadata and uploaded files; cloud object storage can be introduced by swapping the current storage service.
- The backend syntax was sanity-checked with `node --check` across `backend/src`. Frontend dependencies were scaffolded, but not built in this session because packages were not installed.
