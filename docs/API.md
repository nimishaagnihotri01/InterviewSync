# InterviewSync API

Base URL: `/api`

## Health

- `GET /health`
  Returns API health status and timestamp.

## Auth

- `POST /auth/register`
  Register a candidate, interviewer, or admin.
- `POST /auth/login`
  Authenticate and receive access + refresh tokens.
- `POST /auth/refresh`
  Rotate tokens using a valid refresh token.
- `POST /auth/logout`
  Invalidate the current refresh token.
- `GET /auth/me`
  Get the authenticated user profile.

## Users

- `GET /users/me`
  Get the current user profile.
- `PATCH /users/me`
  Update profile fields such as title, skills, timezone, and role-specific profile info.
- `GET /users/me/dashboard`
  Get role-specific dashboard stats and upcoming interviews.

## Companies

- `GET /companies`
  List companies.
- `POST /companies`
  Create a company. Roles: `interviewer`, `admin`.
- `PATCH /companies/:id`
  Update company details. Roles: `interviewer`, `admin`.

## Interviews

- `GET /interviews`
  List interviews visible to the authenticated user.
- `POST /interviews`
  Create and schedule an interview. Roles: `interviewer`, `admin`.
- `GET /interviews/:id`
  Get a populated interview by id.
- `PATCH /interviews/:id/status`
  Update status such as `live` or `completed`. Roles: `interviewer`, `admin`.
- `GET /interviews/room/:roomId`
  Get interview room data. Supports optional `invite` query token.
- `GET /interviews/invite/:invitationToken`
  Resolve an invitation link to interview metadata.

## Evaluations

- `POST /evaluations`
  Submit or update an interview evaluation. Roles: `interviewer`, `admin`.
- `GET /evaluations/interview/:interviewId`
  Get evaluation for a specific interview.
- `GET /evaluations/candidate/:candidateId`
  Get evaluations for a candidate. Candidates can only access their own.

## Code Execution

- `POST /code/execute`
  Execute code using a configured external runner.

Example body:

```json
{
  "language": "javascript",
  "source": "console.log('hello')",
  "stdin": ""
}
```

## AI Assistant

- `POST /ai/questions`
  Generate interview questions for a role.
- `POST /ai/hint`
  Generate a concise hint for the current coding prompt.
- `POST /ai/analyze`
  Analyze candidate code and return AI review output.

## Notifications

- `GET /notifications`
  List notifications for the current user.
- `PATCH /notifications/:id/read`
  Mark a notification as read.
- `PATCH /notifications/read-all`
  Mark every notification as read.

## Sessions

- `GET /sessions/:interviewId`
  Get interview session details including chat, snapshots, and recordings.
- `POST /sessions/:interviewId/recordings`
  Upload a recording file using `multipart/form-data`.

## Admin

- `GET /admin/analytics`
  Platform analytics. Role: `admin`.
- `GET /admin/users`
  List platform users. Role: `admin`.
- `DELETE /admin/interviews/:id`
  Delete an interview and cascade related records. Role: `admin`.

## Socket Events

Client to server:

- `room:join`
- `session:leave`
- `chat:send`
- `chat:typing`
- `code:sync`
- `whiteboard:draw`
- `whiteboard:clear`
- `webrtc:offer`
- `webrtc:answer`
- `webrtc:ice-candidate`
- `screen-share:toggle`
- `timer:sync`

Server to client:

- `room:history`
- `presence:update`
- `chat:new`
- `chat:typing`
- `code:update`
- `whiteboard:draw`
- `whiteboard:clear`
- `webrtc:offer`
- `webrtc:answer`
- `webrtc:ice-candidate`
- `screen-share:toggle`
- `timer:update`
- `notification:new`
