# EventPulse API

A backend REST API for an Event Management Platform. Attendees can browse and register for events; admins can create, update, and delete events, and broadcast real-time announcements to event attendees.

## Tech Stack

- Node.js / Express
- MongoDB / Mongoose
- Socket.io (real-time announcements)
- JWT authentication, bcrypt password hashing
- express-validator for input validation
- Jest + Supertest for testing
- Swagger (OpenAPI) for API documentation

## Local Installation

```bash
git clone https://github.com/nadaayman6911-a/NadaAyman-EventPulse.git
cd NadaAyman-EventPulse
npm install
cp .env.example .env
# fill in MONGO_URI and JWT_SECRET in .env
npm run seed
npm run dev
```

Server runs on `http://localhost:3000` by default.

Run tests:
```bash
npm test
```

## API Endpoints

| Method | Endpoint                        | Description                                  |
|--------|----------------------------------|-----------------------------------------------|
| POST   | /api/auth/register              | Register a new attendee                       |
| POST   | /api/auth/login                 | Log in and receive a JWT                       |
| GET    | /api/auth/me                    | Get current user (auth required)               |
| GET    | /api/events                     | List events (filter, paginate, sort, search)   |
| GET    | /api/events/:id                 | Get a single event                             |
| POST   | /api/events                     | Create an event (admin only)                   |
| PATCH  | /api/events/:id                 | Update an event (admin only)                   |
| DELETE | /api/events/:id                 | Delete an event (admin only)                   |
| POST   | /api/registrations              | Register for an event (auth required)          |
| GET    | /api/registrations/my           | List my registrations (auth required)          |
| DELETE | /api/registrations/:id          | Cancel my own registration (auth required)      |
| POST   | /api/announcements              | Post an announcement to an event (admin only)   |
| GET    | /api/announcements/:eventId     | Get announcement history for an event           |
| GET    | /health                         | Health check (uptime, DB status)                |
| GET    | /api-docs                       | Swagger UI documentation                        |

## Live Deployment

`https://nada-ayman-event-pulse.vercel.app`

> Note: Socket.io real-time features require a persistent server connection and are not supported on Vercel's serverless platform. All REST endpoints function normally on the live deployment.

## Admin Login (seeded)

- Email: `admin@eventpulse.com`
- Password: `Admin12345`
---
Release v1.0.0
