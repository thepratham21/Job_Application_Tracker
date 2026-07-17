# Job Tracker — Backend

Backend for a job application tracker we're building to actually use ourselves while job hunting. Basically a Kanban board for applications (Applied -> OA -> Interview -> Offer/Rejected) plus some stats so you can see if your applications are actually going anywhere.

Built with Node, Express and MongoDB. Two of us are working on this - this repo is just the API, frontend is separate.

## Why we built this

Got tired of tracking 40+ applications in a spreadsheet and losing track of what stage everything was at. Also wanted something with real stats - response rate, how many actually reach interview stage, that kind of thing - instead of just a list.

## Stack

- Express + MongoDB (Mongoose)
- JWT for auth
- bcrypt for password hashing
- zod for validating request bodies
- nodemailer for reset emails + reminder emails
- node-cron for the reminder job

Nothing fancy. We kept it simple on purpose - this is meant for maybe 50 users, not a startup with millions of users, so we skipped stuff like refresh tokens, rate limiting, a proper logging setup, etc. Can add that later if it's actually needed.

## Getting it running

```bash
git clone <repo-url>
cd job-tracker-backend
npm install
cp .env.example .env
```

Then open `.env` and fill in:
- `MONGO_URI` - your MongoDB Atlas connection string
- `JWT_SECRET` - literally any long random string
- `EMAIL_USER` / `EMAIL_PASS` - only needed if you want password reset emails / reminder emails to actually send. Leave blank and the app still works, it just skips sending (see note below)

```bash
npm run dev
```

Should see `MongoDB Connected` and `Server running on port 5000` if everything's set up right.

### Running without email set up

If you haven't bothered with `EMAIL_USER`/`EMAIL_PASS` yet, that's fine - set `ENABLE_REMINDERS=false` in your `.env` and the reminder cron job just won't run. Password reset still technically works too - when email isn't configured, the API response includes the reset link directly (only in dev, never in production) so you can test it without needing an actual inbox.

## Folder structure

```
app.js              - express app, routes get mounted here
server.js            - actual entry point, connects to db and starts the server
config/db.js         - mongoose connection
models/               - User.js, Application.js
controllers/          - the actual logic for each route
validators/            - zod schemas for request validation
middleware/            - auth check + validation wrapper
routes/                 - route definitions, wires everything together
utils/                  - token generation, email sending, the cron job
```

## API routes

All routes are prefixed with `/api`.

### Auth (`/api/auth`)
- `POST /register` - create account
- `POST /login`
- `GET /me` - get your own profile (needs token)
- `PUT /me` - update profile
- `POST /forgot-password` - sends a reset link
- `POST /reset-password/:token` - actually resets it

### Applications (`/api/applications`)
- `POST /` - add a new application
- `GET /` - list yours, supports filtering/search/pagination
- `GET /board` - same data but grouped by status, for the kanban view
- `GET /:id`
- `PUT /:id` - edit fields (not status)
- `PATCH /:id/status` - move it to a different status, this is what the drag-and-drop on the board should call
- `DELETE /:id`

### Dashboard (`/api/dashboard`)
- `GET /stats` - response rate, interview rate etc
- `GET /timeline` - applications over time
- `GET /funnel` - applied -> OA -> interview -> offer counts
- `GET /stale` - applications that haven't moved in a while (used by the reminder job too)

Everything except register/login/forgot-password/reset-password needs an `Authorization: Bearer <token>` header.

## A couple of things worth knowing

- Status changes go through `PATCH /:id/status`, not the regular update route - that's on purpose, it's the only place that updates the status history, so don't try to change status through `PUT /:id`.
- Password reset tokens expire in 30 minutes and only work once.
- The reminder cron sends one email per day per user (not one per stale application), so people don't get spammed.
