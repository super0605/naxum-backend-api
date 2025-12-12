# NaXum Backend API

Node/Express REST API using TypeScript (strict), Prisma, PostgreSQL, JWT auth, and Jest tests.

## Requirements
- Node 18+
- PostgreSQL
- `DATABASE_URL` set in `.env`

## Setup
```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

API runs on `http://localhost:4000`.

## Scripts
- `npm run dev` - dev server with hot reload
- `npm run build` - build for production
- `npm start` - run production server
- `npm test` - run tests
- `npm run lint` - lint code
- `npm run format` - format code

## API Documentation

### Authentication

All authenticated endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

#### POST /auth/register
Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "phone": "+1234567890",
  "password": "password123",
  "name": "John Doe",
  "role": "LEADER" | "MEMBER"
}
```

**Response:** `201 Created`
```json
{
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "phone": "+1234567890",
    "name": "John Doe",
    "role": "LEADER",
    "invitedByUserId": null,
    "createdAt": "2025-01-15T00:00:00.000Z"
  },
  "token": "jwt_token"
}
```

#### POST /auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "user": { ... },
  "token": "jwt_token"
}
```

#### GET /auth/me
Get current user profile.

**Response:** `200 OK`
```json
{
  "user": { ... }
}
```

### Invitations (Leader)

#### POST /invitations
Create a new invitation.

**Request Body:**
```json
{
  "inviteePhone": "+1234567890",
  "inviteeName": "Jane Doe" // optional
}
```

**Response:** `201 Created`
```json
{
  "invitation": {
    "id": "invitation_id",
    "inviteePhone": "+1234567890",
    "inviteeName": "Jane Doe",
    "status": "PENDING",
    "token": "invitation_token",
    "createdAt": "2025-01-15T00:00:00.000Z"
  },
  "inviteUrl": "naxum://invite?token=..."
}
```

**Errors:**
- `409 DUPLICATE_INVITATION` - A pending invitation already exists
- `409 ALREADY_INVITED` - User has already been invited and accepted
- `409 ALREADY_MEMBER` - User is already a team member

#### GET /invitations
List all invitations sent by the leader.

**Response:** `200 OK`
```json
{
  "invitations": [
    {
      "id": "invitation_id",
      "inviteePhone": "+1234567890",
      "inviteeName": "Jane Doe",
      "status": "PENDING" | "ACCEPTED" | "DECLINED",
      "token": "invitation_token",
      "createdAt": "2025-01-15T00:00:00.000Z"
    }
  ]
}
```

#### POST /invitations/check-status
Check invitation status for multiple phone numbers.

**Request Body:**
```json
{
  "phoneNumbers": ["+1234567890", "+0987654321"]
}
```

**Response:** `200 OK`
```json
{
  "statuses": [
    {
      "phone": "+1234567890",
      "status": "PENDING" | "ACCEPTED" | "DECLINED" | "MEMBER" | "NOT_INVITED",
      "canInvite": false
    }
  ]
}
```

### Invitations (Member)

#### GET /invitations/my
List all invitations received by the member.

**Response:** `200 OK`
```json
{
  "invitations": [ ... ]
}
```

#### POST /invitations/:id/accept
Accept an invitation.

**Response:** `200 OK`
```json
{
  "invitation": { ... }
}
```

#### POST /invitations/:id/decline
Decline an invitation.

**Response:** `200 OK`
```json
{
  "invitation": { ... }
}
```

### Team Management (Leader)

#### GET /team/members
List all team members.

**Response:** `200 OK`
```json
{
  "members": [
    {
      "id": "user_id",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "MEMBER",
      "invitedByUserId": "leader_id",
      "createdAt": "2025-01-15T00:00:00.000Z"
    }
  ]
}
```

#### GET /team/hierarchy
Get team hierarchy tree.

**Response:** `200 OK`
```json
{
  "tree": {
    "id": "user_id",
    "name": "Leader",
    "role": "LEADER",
    "invitedByUserId": null,
    "children": [
      {
        "id": "member_id",
        "name": "Member",
        "role": "MEMBER",
        "invitedByUserId": "leader_id",
        "children": []
      }
    ]
  }
}
```

#### GET /team/stats
Get team statistics.

**Response:** `200 OK`
```json
{
  "stats": {
    "totalTeamSize": 5,
    "activeMembers": 5,
    "completionRate": 75
  }
}
```

### Tasks

#### POST /tasks
Create a new task (Leader only).

**Request Body:**
```json
{
  "assignedToUserId": "user_id",
  "title": "Complete project",
  "description": "Finish the project by Friday" // optional
}
```

**Response:** `201 Created`
```json
{
  "task": {
    "id": "task_id",
    "title": "Complete project",
    "description": "Finish the project by Friday",
    "status": "OPEN",
    "createdByUserId": "leader_id",
    "assignedToUserId": "user_id",
    "createdAt": "2025-01-15T00:00:00.000Z"
  }
}
```

**Errors:**
- `409 DUPLICATE_TASK` - A task with the same title already exists for this user
- `403 NOT_IN_TEAM` - Assigned user not in your team

#### GET /tasks
List tasks with optional filters.

**Query Parameters:**
- `status`: `OPEN` | `COMPLETED` (optional)
- `assignedToUserId`: user_id (optional, Leader only)

**Response:** `200 OK`
```json
{
  "tasks": [
    {
      "id": "task_id",
      "title": "Complete project",
      "description": "Finish the project",
      "status": "OPEN",
      "assignedTo": {
        "id": "user_id",
        "name": "Jane Doe"
      },
      "createdAt": "2025-01-15T00:00:00.000Z"
    }
  ]
}
```

#### GET /tasks/:id
Get task details.

**Response:** `200 OK`
```json
{
  "task": {
    "id": "task_id",
    "title": "Complete project",
    "description": "Finish the project",
    "status": "OPEN",
    "createdBy": {
      "id": "leader_id",
      "name": "Leader",
      "email": "leader@example.com"
    },
    "assignedTo": {
      "id": "user_id",
      "name": "Jane Doe",
      "email": "jane@example.com"
    },
    "createdAt": "2025-01-15T00:00:00.000Z"
  }
}
```

#### PATCH /tasks/:id/complete
Mark a task as complete.

**Response:** `200 OK`
```json
{
  "task": {
    "id": "task_id",
    "status": "COMPLETED",
    "completedAt": "2025-01-15T00:00:00.000Z"
  }
}
```

#### GET /tasks/by-member
Get task completion statistics by member (Leader only).

**Response:** `200 OK`
```json
{
  "data": [
    {
      "memberId": "user_id",
      "memberName": "Jane Doe",
      "total": 10,
      "completed": 8,
      "completionRate": 80
    }
  ]
}
```

## Error Responses

All errors follow this format:
```json
{
  "error": "Error message",
  "details": {} // optional, for validation errors
}
```

**Common Status Codes:**
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resources)
- `500` - Internal Server Error

## Testing

Run tests with:
```bash
npm test
```

**Test Coverage:**
- Authentication (register, login, duplicate checks)
- Task assignment and completion
- Team hierarchy

**Testing Strategy:**
- Unit tests for critical business logic (auth, tasks, hierarchy)
- Integration tests for API endpoints
- Tests use a separate test database (configure via `DATABASE_URL`)

## Architecture

### Folder Structure
```
src/
├── app.ts                 # Express app setup
├── server.ts              # Server entry point
├── config/                # Configuration
├── db/                    # Database (Prisma)
├── lib/                   # Utilities (JWT, password, phone)
├── middlewares/           # Express middlewares
└── modules/               # Feature modules
    ├── auth/
    ├── invitations/
    ├── tasks/
    ├── team/
    └── users/
```

### Key Features
- **TypeScript** with strict mode
- **Prisma ORM** for database access
- **JWT** for authentication
- **Zod** for input validation
- **Express** with middleware pattern
- **Error handling** with proper error types
- **Phone normalization** for consistent contact matching

## Notes
- Phone numbers are normalized (spaces, dashes, parentheses removed) for consistent matching
- Invitations use token-based share links: `naxum://invite?token=...`
- Tasks cannot be duplicated (same title + same user + OPEN status)
- Team hierarchy is built from invitation relationships
