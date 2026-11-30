# Newsletter API

A Node.js and Express backend for user accounts, contact management, reminders, blog content and scheduled web-push notifications. It uses MongoDB for persistence, JWT-based authentication, Cloudinary for contact-photo uploads and Web Push for browser notifications.

## Features

- User registration and login with password hashing and JWT authentication.
- Contact records with company, role, email, phone, notes, priority and photo fields.
- Contact-photo uploads through Cloudinary.
- User-associated reminders with title, message, priority, contact and scheduled time.
- Browser push subscription and scheduled reminder notifications.
- Protected blog creation and listing endpoints.
- A Twilio call-service helper is present for reminder-related development; it is not currently wired into the mounted HTTP routes.

## Technology

- Node.js and Express 5
- MongoDB and Mongoose
- JSON Web Tokens and bcrypt
- Cloudinary
- web-push and node-schedule
- Twilio SDK helper

## Requirements

- Node.js and npm
- A MongoDB connection string
- Cloudinary account credentials for contact-photo uploads
- VAPID key pair if browser push notifications are required

## Getting started

1. Clone the repository.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy the example environment file:

   ```bash
   cp .env.example .env
   ```

4. Fill in the values in `.env`. Use unique, strong secrets and credentials from your own service accounts.
5. Start the API:

   ```bash
   npm start
   ```

The server defaults to port `3000`.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `PORT` | No | HTTP port; defaults to `3000` |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | JWT signing and verification secret; use at least 32 random characters |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret |
| `VAPID_PUBLIC_KEY` | For push | Public VAPID key |
| `VAPID_PRIVATE_KEY` | For push | Private VAPID key; keep it secret |
| `VAPID_SUBJECT` | No | VAPID contact URI; defaults to a placeholder mailto value |
| `TWILIO_SID` | Optional | Twilio account SID for the call-service helper |
| `TWILIO_AUTH_TOKEN` | Optional | Twilio authentication token |
| `TWILIO_PHONE` | Optional | Twilio sender number |
| `BASE_URL` | Optional | Public base URL used by the call-service helper |

Never commit your real `.env` file or paste service credentials into source code.

## HTTP routes

The current Express application mounts these routes:

| Method | Path | Authentication | Purpose |
|---|---|---|---|
| `POST` | `/auth/signUp` | Public | Register a user |
| `POST` | `/auth/login` | Public | Authenticate a user and receive a JWT |
| `GET` | `/auth/me` | Bearer token | Return the authenticated user |
| `GET` | `/contact` | Bearer token | List the authenticated user's contacts |
| `POST` | `/contact` | Bearer token | Create a contact and upload a photo |
| `GET` | `/contact/:id` | Bearer token | Fetch a contact owned by the authenticated user |
| `PATCH` | `/contact/:id` | Bearer token | Update a contact owned by the authenticated user |
| `GET` | `/reminder` | Bearer token | List the authenticated user's reminders |
| `POST` | `/reminder` | Bearer token | Create a reminder |
| `PATCH` | `/reminder/:id` | Bearer token | Update a reminder |
| `GET` | `/blog` | Bearer token | List blog entries |
| `POST` | `/blog` | Bearer token | Create a blog entry |
| `POST` | `/subscribe` | Public | Register an in-memory browser push subscription |
| `POST` | `/schedule-push` | Public | Schedule a push notification for the current process |

Push routes return HTTP 503 when VAPID credentials are not configured.

## Push notification behaviour

The current implementation stores the browser subscription in process memory and schedules jobs in the running Node.js process. Subscriptions and scheduled jobs are therefore not durable across server restarts or deployments. Use a persistent subscription store and durable job queue before relying on this for production-critical reminders.

## Testing

The `package.json` test command is currently a placeholder that exits with an error because an automated test suite has not yet been added. Do not treat `npm test` as a passing validation command.

## Security and known follow-up work

- Database, JWT, Cloudinary and VAPID credentials are read from environment variables rather than embedded in source files.
- Rotate any credentials that were previously committed to this repository. Removing a value from the latest source does not remove it from Git history.
- Contact-by-ID GET and PATCH routes now require authentication and scope lookups to the authenticated user's records. Add automated ownership tests before public deployment.
- Review the push subscription and scheduling routes before exposing them publicly; they currently do not require authentication.
- Add automated tests for authentication, contact ownership, reminder ownership, uploads and push scheduling.

## License

The package metadata currently declares the ISC license. Add a `LICENSE` file if you intend to make the reuse terms explicit to visitors.
