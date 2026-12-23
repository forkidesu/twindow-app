# Twindow

Twindow is a small social calendar for finding time to hang out. You mark the days and hours you're free, add your friends, and see when your free time lines up with theirs.

## Features

- **Accounts**: sign up, log in and log out. Sessions last 7 days.
- **Friends**: send, cancel, accept and reject friend requests, and remove friends.
- **Free time calendar**:
  - Month view and year view, up to 12 months ahead.
  - Click a day to add blocks of free time, or mark the whole day. Blocks that overlap are merged automatically.
  - See which friends are free on each day, and when you're both free.
  - Only your friends can see your free time, and only you can change it.
  - Refreshes every minute and whenever you switch back to the tab.
- **Customizable calendar**: week start day, 12 or 24 hour time, colors, and showing or hiding friends one by one. Settings are saved per user.
- **Light and dark theme**, with a circular reveal animation when switching.

## Tech stack

| Part | Built with |
|---|---|
| Frontend | React 19, TypeScript, Vite 7, Tailwind CSS 4, React Router 7, Axios, date-fns, lucide-react |
| Backend | Node.js, Express 5, Mongoose 9, JSON Web Tokens, bcryptjs, helmet, express-rate-limit |
| Database | MongoDB (e.g. MongoDB Atlas) |

## Project structure

```
twindow-app/
├── backend/
│   ├── Controllers/    request handlers (auth, users, friends, free time)
│   ├── Middlewares/    JWT check for protected routes
│   ├── Models/         Mongoose models (User, FriendRequest, Friendship, FreeTime)
│   ├── Routes/         Express routers
│   ├── util/           token helper
│   └── server.js       app setup, CORS, security, DB connection
└── frontend/
    ├── public/         favicon and hosting redirect rules
    └── src/
        ├── components/ navbar, friends panel, theme button, calendar/
        ├── context/    auth, friends and theme state
        ├── pages/      login, signup, dashboard, profile
        ├── services/   API client (api.ts)
        └── styles/     global styles and themes
```

## Getting started

### Requirements

- Node.js 20.19+ or 22.12+
- A MongoDB database. A free MongoDB Atlas cluster works; make sure your IP is allowed under **Network Access**. A self-hosted one must run as a replica set, because changing a username uses a transaction.

### 1. Install

```bash
cd backend
npm install
cd ../frontend
npm install
```

### 2. Environment variables

Copy the example files and fill them in:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

**backend/.env**

| Variable | Description |
|---|---|
| `PORT` | Port for the API. Defaults to `5000`. |
| `MONGODB_URI` | MongoDB connection string. |
| `TOKEN_KEY` | Secret used to sign login tokens. Use a long random string. |
| `CLIENT_URL` | Frontend URL(s) allowed to call the API, comma separated. Defaults to `http://localhost:5173`. |

To generate a `TOKEN_KEY`:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

**frontend/.env**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend URL without `/api`. Defaults to `http://localhost:5000`. |

For local development, the frontend `.env` is optional.

### 3. Run

In one terminal:

```bash
cd backend
npm run dev
```

In another:

```bash
cd frontend
npm run dev
```

Then open http://localhost:5173.

## Scripts

| Folder | Command | What it does |
|---|---|---|
| backend | `npm run dev` | Start the API with auto-restart (nodemon) |
| backend | `npm start` | Start the API (production) |
| backend | `npm test` | Run the tests |
| frontend | `npm run dev` | Start the Vite dev server |
| frontend | `npm run build` | Type-check and build to `frontend/dist` |
| frontend | `npm run preview` | Serve the production build locally |
| frontend | `npm run lint` | Run ESLint |

## API

All routes are under `/api`. Every route except signup, login and logout needs an `Authorization: Bearer <token>` header.

**Auth**

| Method | Route | Description |
|---|---|---|
| POST | `/auth/signup` | Create an account (`username`, `password` of at least 8 characters) |
| POST | `/auth/login` | Log in, returns a token |
| POST | `/auth/logout` | Log out |
| GET | `/auth/verify` | Check a token and return the user |

Each IP gets 10 signups and 10 failed logins every 15 minutes.

**Users**

| Method | Route | Description |
|---|---|---|
| GET | `/user/profile` | Current user's profile |
| PUT | `/user/profile` | Change username (friends and free time move with it) |
| POST | `/user/online-status` | Set `is_online` |

**Friends**

| Method | Route | Description |
|---|---|---|
| POST | `/friend-requests` | Send a request (`receiverUsername`) |
| GET | `/friend-requests` | Requests you've received and sent |
| PATCH | `/friend-requests/:senderUsername` | Accept or reject (`status`: `accepted` / `rejected`) |
| DELETE | `/friend-requests/:receiverUsername` | Cancel a request you sent |
| GET | `/friends` | Your friends |
| DELETE | `/friends/remove/:friendUsername` | Remove a friend |

**Free time**

| Method | Route | Description |
|---|---|---|
| GET | `/free-time?year=YYYY` | Your free time and your friends' free time, from January of that year to 12 months ahead |
| POST | `/free-time` | Add a block (`date` as `YYYY-MM-DD`, `start` and `end` as `HH:mm`) |
| DELETE | `/free-time/:id` | Remove one of your blocks |

Only days from today up to 12 months ahead can be added.

