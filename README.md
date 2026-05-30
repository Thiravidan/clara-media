# Clara-media

A LinkedIn-inspired developer social network built on the **PERN** stack (PostgreSQL · Express · React · Node) plus **Prisma**, **Socket.io**, **Redux Toolkit**, **React Query**, **Tailwind CSS**, **Framer Motion**, **React Hook Form + Zod**, and **JWT** with refresh tokens.

This project is built as a **learning-friendly, production-shaped scaffold** — clean architecture (controllers → services → repositories), real auth, real-time chat, infinite-scroll feed, image uploads, dark mode, and more.

---

## 1. One-command setup (Windows)

> Make sure **Node.js 18+** and **PostgreSQL 14+** are installed and `psql` is on your PATH.

From the project root, just run:

```bat
setup.bat
```

The script will:

1. Create the full folder structure.
2. Generate `.env` files for backend and frontend.
3. `npm install` both apps.
4. Generate Prisma client.
5. Create the `clara_media` database in PostgreSQL.
6. Run the initial migration.
7. Start the backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) in new terminals.
8. Open the browser automatically.

> If `setup.bat` already ran once, re-running it is safe — it skips folders/files that already exist.

After everything is up, seed sample users + posts:

```bat
cd backend
npm run seed
```

Sample logins: `alice@clara.dev`, `bob@clara.dev`, `clara@clara.dev` — password `password123`.

---

## 2. Manual setup (any OS)

### Prerequisites

- Node.js 18+
- PostgreSQL 14+ running locally
- Create database: `CREATE DATABASE clara_media;`

### Backend

```bash
cd backend
cp .env.example .env   # or use the .env created by setup.bat
npm install
npx prisma migrate dev --name init
npm run seed           # optional
npm run dev            # http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```

---

## 3. Project structure

```
Clara-media/
├── setup.bat
├── database/
│   └── init.sql
├── backend/
│   ├── prisma/schema.prisma
│   ├── seeders/seed.js
│   ├── src/
│   │   ├── app.js                 # express + http + socket.io bootstrap
│   │   ├── config/                # env + prisma client
│   │   ├── controllers/           # thin HTTP handlers
│   │   ├── routes/                # /api/* routers
│   │   ├── middleware/            # auth, validate, upload, error
│   │   ├── services/              # business logic
│   │   ├── repositories/          # Prisma data access
│   │   ├── validators/            # Zod schemas
│   │   ├── sockets/               # realtime: chat, presence, notifications
│   │   └── utils/                 # jwt, logger, apiError
│   ├── uploads/                   # local image storage (served at /uploads)
│   └── package.json
└── frontend/
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── main.jsx · App.jsx
        ├── api/                   # axios client + endpoint wrappers
        ├── components/            # Navbar, Avatar, ErrorBoundary, Skeleton
        ├── layouts/MainLayout.jsx
        ├── routes/ProtectedRoute.jsx
        ├── pages/                 # Landing, Login, Register, Feed, Profile, Messages, ...
        ├── features/posts/        # Composer, PostCard
        ├── hooks/                 # useAuth, useDebounce
        ├── services/socket.js
        ├── store/                 # Redux Toolkit (auth, ui)
        └── utils/format.js
```

---

## 4. Tech stack

| Layer       | Libraries                                                                                                  |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| Frontend    | React 18 · Vite · React Router · Axios · React Query · Redux Toolkit · Tailwind CSS · Framer Motion · React Hook Form · Zod · Socket.io-client · React Hot Toast |
| Backend     | Node.js · Express · Prisma ORM · JWT · Bcryptjs · Socket.io · Nodemailer · Multer · Helmet · CORS · express-rate-limit · Zod · Morgan |
| Database    | PostgreSQL                                                                                                 |
| Realtime    | Socket.io (chat, typing, presence, notifications)                                                          |

---

## 5. Database schema (Prisma)

Models defined in `backend/prisma/schema.prisma`:

- `User` — credentials, profile fields, verification & reset tokens
- `Post` — content, image, like/comment counters
- `Comment`, `Like`, `Follower`
- `Notification` — `LIKE` / `COMMENT` / `FOLLOW`
- `Message` — direct messages
- `RefreshToken` — server-side refresh token store

Run migrations / open Studio:

```bash
cd backend
npx prisma migrate dev
npx prisma studio
```

---

## 6. Authentication flow

- **Register** → `POST /api/auth/register` (hashes password with bcrypt, sends verification token by email or console).
- **Login** → `POST /api/auth/login` returns an **access token** (15 min) in JSON and stores a **refresh token** (7 days) in an httpOnly cookie + DB.
- **Auto-refresh** → Axios response interceptor calls `POST /api/auth/refresh` on a 401 and retries the request.
- **Logout** → `POST /api/auth/logout` clears cookie and removes refresh token from DB.
- **Forgot / Reset** → `POST /api/auth/forgot-password` and `POST /api/auth/reset-password` using one-hour tokens.
- **Verify email** → `GET /api/auth/verify/:token`.
- **Protected routes** → `requireAuth` middleware validates the bearer access token.

Frontend stores `accessToken` + `user` in Redux (persisted to `localStorage`). `ProtectedRoute` guards authenticated pages.

---

## 7. REST API reference

Base URL: `http://localhost:5000/api`

### Auth
| Method | Path | Body |
| ------ | ---- | ---- |
| POST | `/auth/register` | `{ username, fullName, email, password }` |
| POST | `/auth/login` | `{ email, password }` |
| POST | `/auth/logout` | — |
| POST | `/auth/refresh` | (cookie) |
| GET  | `/auth/verify/:token` | — |
| POST | `/auth/forgot-password` | `{ email }` |
| POST | `/auth/reset-password`  | `{ token, password }` |

### Users
| Method | Path | Notes |
| ------ | ---- | ----- |
| GET  | `/users?q=...` | search by username/name |
| GET  | `/users/me`    | requires auth |
| GET  | `/users/:id`   | public profile |
| PUT  | `/users/:id`   | edit own profile |

### Posts
| Method | Path | Notes |
| ------ | ---- | ----- |
| GET    | `/posts?cursor=&take=` | personalized feed (cursor-based) |
| GET    | `/posts/trending` | top by likes |
| GET    | `/posts/search?q=` | search content |
| GET    | `/posts/user/:userId` | user's posts |
| POST   | `/posts` | `{ content, imageUrl? }` |
| PUT    | `/posts/:id` | edit own |
| DELETE | `/posts/:id` | delete own |

### Social
| Method | Path | Notes |
| ------ | ---- | ----- |
| POST/DELETE | `/likes` | `{ postId }` — toggle |
| GET    | `/comments/:postId` | list |
| POST   | `/comments` | `{ postId, content }` |
| DELETE | `/comments/:id` | own only |
| POST/DELETE | `/follow` | `{ userId }` — toggle |
| GET    | `/followers/:userId` |  |
| GET    | `/following/:userId` |  |

### Messages & notifications
| Method | Path |
| ------ | ---- |
| GET  | `/messages` (inbox) |
| GET  | `/messages/:userId` (thread) |
| POST | `/messages` `{ receiverId, message }` |
| GET  | `/notifications` |
| POST | `/notifications/read` |

### Uploads
| Method | Path | Body |
| ------ | ---- | ---- |
| POST   | `/upload` | `multipart/form-data` field `file` (image, ≤5 MB) |

---

## 8. Real-time events (Socket.io)

Connect to `VITE_SOCKET_URL` with `auth: { token: <accessToken> }`.

| Event | Direction | Payload |
| ----- | --------- | ------- |
| `chat:send`    | client → server | `{ to, message, id }` |
| `chat:new`     | server → client | `{ from, message, id, at }` |
| `chat:typing`  | both | `{ to }` / `{ from }` |
| `chat:read`    | both | `{ from }` / `{ by }` |
| `presence:update` | server → client | `{ userId, online }` |
| `notification:new` | server → client | server-emitted |

---

## 9. Environment variables

`backend/.env`:

```
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/clara_media?schema=public
JWT_ACCESS_SECRET=change_me_access_secret
JWT_REFRESH_SECRET=change_me_refresh_secret
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM="Clara Media <noreply@clara.local>"
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

`frontend/.env`:

```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

> If SMTP creds are blank, verification + reset emails are simply logged to the backend console — perfect for local testing.

---

## 10. Features included

**Auth & users**: register, login, logout, JWT + refresh tokens, email verification, forgot/reset password, protected routes, edit profile, avatar upload, user search.

**Feed**: create / edit / delete posts, image upload, infinite scrolling, personalized feed (your follows + you), trending sidebar.

**Social**: like / unlike, comments, follow / unfollow, followers + following lists, notifications (LIKE / COMMENT / FOLLOW).

**Messaging**: 1-to-1 real-time chat, typing indicator, online presence, read receipts, conversation history.

**UI**: dark mode (Tailwind `class` strategy), responsive layout, mobile-friendly nav, skeleton loaders, toast notifications, Framer Motion animations, error boundary.

**Engineering**: clean architecture (controllers → services → repositories), Zod validation layer, centralized error handler, request logging, JWT helpers, Axios interceptor with automatic refresh + retry, React Query caching, optimistic UI, code-splitting via `React.lazy`, debounced search.

**Security**: bcrypt password hashing, JWT validation, httpOnly refresh cookie, Helmet headers, CORS allow-list, express-rate-limit, Zod input validation, Prisma parameterized queries (SQL-injection safe).

---

## 11. NPM scripts

Backend (`backend/package.json`):

| Script | Description |
| ------ | ----------- |
| `npm run dev`             | nodemon dev server |
| `npm start`               | production start |
| `npm run seed`            | seed sample users + posts |
| `npm run prisma:migrate`  | run migrations |
| `npm run prisma:generate` | regenerate client |
| `npm run prisma:studio`   | open Prisma Studio UI |

Frontend (`frontend/package.json`):

| Script | Description |
| ------ | ----------- |
| `npm run dev`     | Vite dev server |
| `npm run build`   | production build |
| `npm run preview` | preview the build |

---

## 12. Troubleshooting

- **`prisma migrate` fails** — check `DATABASE_URL` in `backend/.env`, confirm Postgres is running, and that user `postgres` can create databases.
- **CORS errors** — make sure `CLIENT_URL` in `backend/.env` matches the frontend origin exactly.
- **Socket auth error** — Socket.io requires a valid access token; sign in first.
- **Images not loading** — local uploads are served from `http://localhost:5000/uploads/...`. For production, plug in Cloudinary using the env vars.
- **Port already in use** — change `PORT` in `backend/.env` and `VITE_API_URL` / `VITE_SOCKET_URL` in `frontend/.env`.

---

## 13. Where to go next (learning track)

1. Read `backend/src/app.js` to see how Express, Socket.io, middleware, and routes wire up.
2. Trace an HTTP request: **route → controller → service → repository → Prisma**. (Try `POST /api/posts`.)
3. Trace an auth flow: `Login.jsx` → `api/client.js` → `auth.controller.js` → `auth.service.js` → JWT issuance → Axios interceptor.
4. Trace real-time: `Messages.jsx` → `services/socket.js` → `backend/src/sockets/index.js`.
5. Add your own feature: e.g. *hashtags*, *bookmarks*, or *post sharing*. The architecture is ready for it.

Happy hacking! 🚀
