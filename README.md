# GATE Prep Tracker

Full-stack Next.js application for serious GATE CSE aspirants tracking plans, study sessions, revisions, tests, analytics, and subject mastery in one place.

## Stack

- Next.js App Router + TypeScript
- Prisma ORM + PostgreSQL
- Custom cookie/JWT authentication
- Recharts for analytics
- Tailwind CSS for the responsive UI

## Quick Start

1. Copy `.env.example` to `.env`.
2. Start PostgreSQL locally or run `docker compose up -d`.
3. Install dependencies with `npm install`.
4. Generate the Prisma client with `npm run prisma:generate`.
5. Push the schema with `npm run db:push`.
6. Seed the demo account with `npm run prisma:seed`.
7. Start the app with `npm run dev`.

Demo credentials after seeding:

- Email: `air1@example.com`
- Password: `gate12345`

## Features

- Email/password signup, login, logout, and persistent Postgres-backed data
- Daily plan board with editable checklist, countdown, and motivational target
- 25-minute and 50-minute Pomodoro modes with automatic session logging
- Daily, weekly, monthly, and total study-hour summaries
- Subject tracker with predefined GATE CSE subjects and topic-level notes/revision progress
- Spaced-repetition reminders across 5 revision cycles
- Study analytics, streaks, consistency, and subject distribution charts
- Weekly quiz, subject test, and mock-test performance tracking
- CSV export for sessions and test history
- Responsive light/dark UI

## Notes

- The GATE exam countdown date is configurable through `NEXT_PUBLIC_GATE_EXAM_DATE`.
- The app seeds predefined subjects and topics automatically for each new user.

## GitHub + Vercel Deployment

1. Create a new empty GitHub repository.
2. Push this project to that repository.
3. Import the GitHub repository into Vercel.
4. Add the required environment variables in Vercel:
   - `DATABASE_URL`
   - `SESSION_SECRET`
   - `NEXT_PUBLIC_GATE_EXAM_DATE`
5. Provision a hosted PostgreSQL database before deploying.
6. Run `npm run db:push` against the hosted database once before first use.

Recommended docs:

- GitHub repository creation: https://docs.github.com/create-a-repo
- Vercel Git deployments: https://vercel.com/docs/deployments/git
- Vercel environment variables: https://vercel.com/docs/projects/environment-variables
