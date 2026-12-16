# Task Tracker

A full stack task manager with user accounts. Each user signs up, logs in and sees only their own tasks.

## Features
- Sign up and log in with JWT authentication
- Passwords stored as bcrypt hashes
- Create, complete and delete tasks
- Every user only sees their own tasks

## Tech stack
- Frontend: React, Vite
- Backend: Node.js, Express
- Database: MongoDB Atlas, Mongoose

## Run locally
1. In `server/`, create a `.env` file with `DB_USER`, `DB_PASS`, `DB_HOST`, `DB_NAME` and `JWT_SECRET`, then run `npm install` and `node server.js`.
2. In `client/`, run `npm install` and `npm run dev`.
