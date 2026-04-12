# Comment & Review System

A modern, responsive comment section with nested threads, built with React, Tailwind CSS, and an optional Express backend.

## Features

- **Main input**: "Write a comment..." with avatar placeholder; submit disabled when empty
- **Comment cards**: Avatar, name, relative timestamp, comment text
- **Actions**: Like (heart + counter) and Reply with hover states
- **Nested threads**: Replies indented with a left border guideline
- **Reply input**: Opens below the comment when you click Reply; Cancel/Submit
- **Responsive**: Works on mobile and desktop
- **Placeholder data**: Two levels of nested comments included

## Project structure

- **frontend/** – React + Vite + Tailwind (comment UI)
- **backend/** – Express API for comments (optional; frontend works with local state by default)

## Run locally

### Frontend (required)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

### Backend (optional)

To persist comments and use the API:

```bash
cd backend
npm install
npm run dev
```

Runs at http://localhost:3001. To use it from the frontend, create `frontend/.env` with:

```
VITE_API_URL=http://localhost:3001
```

Then wire the Comment Section to use `fetchComments`, `postComment`, `postReply`, and `toggleLike` from `frontend/src/api/comments.js` (e.g. on mount and on submit/like).

## Stack

- React 19, Vite 7, Tailwind CSS 4
- Express, CORS


