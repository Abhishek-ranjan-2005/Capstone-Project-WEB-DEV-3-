# NoteSpace: Notion Clone (MERN Capstone, Topic 4)

A notes app with folders, tags and sharing that reminds students to revise old notes.

**Unique twist:** the **Revise today** page lists notes that have not been opened for 7 days.

## Stack
- Backend: express, mongoose, dotenv, bcrypt, jsonwebtoken (Node core module `crypto` for share links)
- Frontend: react, react-router-dom, Fetch API, Context API (Vite is the dev tool)

## Mandatory requirements checklist
| Requirement | Where |
|---|---|
| MVC backend (models, controllers, routes, middleware, config) | `backend/` |
| `.env` not committed | `.gitignore`, template in `backend/.env.example` |
| Register/login, bcrypt, JWT access + refresh tokens | `controllers/authController.js`, `utils/tokens.js` |
| Protected route + RBAC route | `middleware/auth.js` (`protect`, `authorize`), `routes/adminRoutes.js` |
| Schemas with validation + relationships | `models/` (Note -> User, Folder; Folder -> Folder parent) |
| Aggregation pipeline + index | `getTagStats`, `getStats` in controllers; text index in `models/Note.js` |
| Centralised error handler | `middleware/errorHandler.js` |
| REST API tested with Postman | `postman/NoteSpace.postman_collection.json` |
| React routing, controlled forms, Context API, protected pages | `frontend/src` |

## Features
- Register and login; refresh tokens are rotated and stored hashed
- Roles `user` and `admin`; admin routes are guarded by RBAC middleware
- Folders (nested through a parent reference) and notes CRUD, tags, pinned notes
- Search by title and content with a MongoDB text index
- Read-only share links with a token from `crypto.randomBytes`
- Trash with restore and permanent delete
- Revise today list; opening a note resets its timer
- Admin panel with per-user stats ($group + $lookup)

## Run it
Requires Node 18+ and MongoDB running locally (or an Atlas URI).

```bash
# 1. backend
cd backend
npm install
cp .env.example .env      # then set the two JWT secrets
npm run seed              # optional demo data
npm run dev               # http://localhost:5000

# 2. frontend (new terminal)
cd frontend
npm install
npm run dev               # http://localhost:5173
```

Seed accounts:
- Admin: `admin@notespace.com` / `Admin@123`
- User: `demo@notespace.com` / `Demo@123`

New sign-ups are always `user`. The admin comes from the seed script.

## API summary
| Method | Route | Notes |
|---|---|---|
| POST | `/api/auth/register`, `/login`, `/refresh` | public |
| POST | `/api/auth/logout` | protected |
| GET | `/api/auth/me` | protected |
| GET/POST | `/api/folders` | protected |
| PUT/DELETE | `/api/folders/:id` | protected |
| GET | `/api/notes?folder=&tag=&q=&pinned=` | list and search |
| POST | `/api/notes` | create |
| GET | `/api/notes/trash`, `/revise`, `/tags` | trash, revise list, tag counts |
| GET/PUT/DELETE | `/api/notes/:id` | DELETE moves to trash |
| PATCH | `/api/notes/:id/restore` | restore from trash |
| DELETE | `/api/notes/:id/permanent` | delete forever |
| POST/DELETE | `/api/notes/:id/share` | create or stop share link |
| GET | `/api/share/:token` | public, read-only |
| GET | `/api/admin/users`, `/stats` | admin only |
| DELETE | `/api/admin/users/:id` | admin only |

## Postman
Import `postman/NoteSpace.postman_collection.json`, seed the database, then run the folders in order. Tokens and ids are stored in collection variables by the test scripts.
