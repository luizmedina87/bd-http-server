# Chirpy

Chirpy is a REST API for a short-form social platform. It supports user registration and authentication, JWT-based sessions, refreshable access tokens, and creating, reading, filtering, and deleting chirps (short posts limited to 140 characters).

The project includes a lightweight web interface and demonstrates a practical TypeScript backend with PostgreSQL, Drizzle ORM, password hashing, authentication middleware, metrics, and webhook handling.

## Features

- Register and update users
- Log in with hashed passwords
- Issue access and refresh tokens
- Revoke refresh tokens
- Create, retrieve, filter, and delete chirps
- Filter chirps by author and sort them ascending or descending
- Automatically run database migrations at startup
- Serve a static web interface from `/app`
- Track request metrics and expose `/admin/metrics`
- Accept Polka upgrade webhooks for Chirpy Red users

## Tech Stack

- Node.js and TypeScript
- Express
- PostgreSQL
- Drizzle ORM
- Argon2
- JSON Web Tokens
- Vitest

## Prerequisites

- Node.js 22 (see `.nvmrc`)
- npm
- PostgreSQL

## Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/luizmedina87/bd-http-server.git
cd bd-http-server
nvm use
npm install
```

Create a PostgreSQL database:

```bash
createdb chirpy
```

Create a `.env` file in the project root:

```dotenv
DB_URL=postgres://username:password@localhost:5432/chirpy?sslmode=disable
PORT=8080
PLATFORM=dev
JWT_SECRET=replace-with-a-long-random-secret
POLKA_KEY=replace-with-your-webhook-api-key
```

Replace `username` and `password` with your PostgreSQL credentials. `JWT_SECRET` should be a strong, random value; keep this file private.

## Running the Server

Build and start the server:

```bash
npm run dev
```

Database migrations run automatically when the server starts.

The API will be available at:

- API health check: `http://localhost:8080/api/healthz`
- Web interface: `http://localhost:8080/app`
- Metrics: `http://localhost:8080/admin/metrics`

To build and run the compiled server separately:

```bash
npm run build
npm start
```

## API Overview

| Method | Endpoint | Description | Authentication |
| --- | --- | --- | --- |
| `GET` | `/api/healthz` | Check server readiness | No |
| `POST` | `/api/users` | Register a user | No |
| `PUT` | `/api/users` | Update email and password | Bearer token |
| `POST` | `/api/login` | Log in and receive access/refresh tokens | No |
| `POST` | `/api/refresh` | Issue a new access token | Refresh token |
| `POST` | `/api/revoke` | Revoke a refresh token | Refresh token |
| `POST` | `/api/chirps` | Create a chirp | Bearer token |
| `GET` | `/api/chirps` | Retrieve chirps, optionally by author and sort order | No |
| `GET` | `/api/chirps/:chirpId` | Retrieve one chirp | No |
| `DELETE` | `/api/chirps/:chirpId` | Delete a chirp owned by the authenticated user | Bearer token |
| `POST` | `/admin/reset` | Reset application metrics or database data in development | No |
| `POST` | `/api/polka/webhooks` | Receive Polka upgrade events | API key |

### Example Requests

Register a user:

```bash
curl -X POST http://localhost:8080/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"hello@example.com","password":"secure-password"}'
```

Log in:

```bash
curl -X POST http://localhost:8080/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"hello@example.com","password":"secure-password"}'
```

Create a chirp using the access token returned by login:

```bash
curl -X POST http://localhost:8080/api/chirps \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{"body":"Hello, Chirpy!"}'
```

Retrieve chirps with optional author and sort query parameters:

```bash
curl "http://localhost:8080/api/chirps?authorId=USER_UUID&sort=desc"
```

## Testing

Run the test suite:

```bash
npm test
```

## Database Commands

Generate a migration after changing the Drizzle schema:

```bash
npm run generate
```

Apply migrations manually:

```bash
npm run migrate
```
