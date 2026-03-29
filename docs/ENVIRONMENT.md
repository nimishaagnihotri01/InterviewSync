# Environment Guide

## Backend `.env`

- `NODE_ENV`
  Runtime mode. Use `production` in deployed environments.
- `PORT`
  Express + Socket.io server port. Local default: `5050`.
- `APP_BASE_URL`
  Public backend URL used to build upload asset URLs. Local default: `http://localhost:5050`.
- `CLIENT_URL`
  Frontend origin allowed by CORS and Socket.io.
- `MONGODB_URI`
  MongoDB connection string.
- `JWT_SECRET`
  Access-token signing secret.
- `JWT_EXPIRES_IN`
  Access-token lifetime.
- `REFRESH_TOKEN_SECRET`
  Refresh-token signing secret.
- `REFRESH_TOKEN_EXPIRES_IN`
  Refresh-token lifetime.
- `OPENAI_API_KEY`
  OpenAI API key used by the AI assistant service.
- `OPENAI_MODEL`
  Model name passed to the OpenAI Responses API.
- `CODE_RUNNER_URL`
  URL for a Piston-compatible code execution service.
- `CODE_RUNNER_API_KEY`
  Optional bearer token for the execution service.
- `SMTP_HOST`
  SMTP host for invitations and reminders.
- `SMTP_PORT`
  SMTP port.
- `SMTP_SECURE`
  `true` for TLS-only SMTP connections.
- `SMTP_USER`
  SMTP username.
- `SMTP_PASS`
  SMTP password.
- `EMAIL_FROM`
  Display sender address for outbound mail.
- `REMINDER_WINDOW_MINUTES`
  How soon before start time reminders should be sent.
- `UPLOAD_DIR`
  Relative directory for uploaded recordings in local storage mode.

## Frontend `.env`

- `VITE_API_URL`
  Public API base URL, for example `https://api.example.com/api`. Local default: `http://localhost:5050/api`.
- `VITE_SOCKET_URL`
  Public Socket.io origin, for example `https://api.example.com`. Local default: `http://localhost:5050`.

## Production Recommendations

- Use unique long secrets for `JWT_SECRET` and `REFRESH_TOKEN_SECRET`.
- Point `MONGODB_URI` to MongoDB Atlas or another managed cluster.
- Replace local recording storage with S3, GCS, or another object store if you need durable media retention.
- Restrict `CLIENT_URL` to your production frontend domain.
- Keep `CODE_RUNNER_URL` isolated from your main backend and use a sandboxed execution environment.
- Store all secrets in your deployment platform’s secret manager, not in committed files.

## Deployment Targets

### Vercel

- Build command: `npm run build --workspace frontend`
- Output directory: `frontend/dist`
- Environment variables: `VITE_API_URL`, `VITE_SOCKET_URL`

### Render / Railway / AWS

- Start command: `npm run start --workspace backend`
- Required envs: backend `.env` keys above
- Ensure websockets are enabled for Socket.io traffic
- Mount persistent or cloud storage for recordings if local uploads are not acceptable
