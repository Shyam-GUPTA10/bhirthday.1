# Birthday Party Planner

A birthday planning and booking platform. Visitors can browse decoration packages and add-ons, request a booking, track its status, and play birthday-themed browser games.

[Open the live site](https://bhirthday-1.vercel.app)

## Features

- Decoration catalog with packages, add-ons, and previous-work photos.
- Customer accounts, email or phone verification, booking requests, and status tracking.
- An admin dashboard for managing users, bookings, decorations, and installation progress.
- A game hub with activities such as trivia, memory, balloon pop, and pinball.
- A Gemini-backed planning chat when the API key is configured.

## Stack and layout

| Path | Purpose |
| --- | --- |
| `public/` | HTML, CSS, and JavaScript for the site, dashboards, and games |
| `server.js` | Express entry point for the site and API |
| `routes/`, `controllers/`, `middleware/` | API routes, application logic, and authentication |
| `models/`, `config/` | Mongoose models and MongoDB connection |
| `vercel.json`, `Dockerfile` | Vercel and container deployment configuration |

## Run locally

Use Node.js 18 or later, npm, and a MongoDB instance. Copy `.env.example` to `.env` and set `MONGODB_URI` and a unique `JWT_SECRET`. Configure SMTP or Twilio for the verification channels you use. Set `GEMINI_API_KEY` to enable planning chat.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Use `npm start` to run without the development watcher. To load sample decorations, run `npm run seed` against a disposable database. The seed replaces the existing decoration collection.
