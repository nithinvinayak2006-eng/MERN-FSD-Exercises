# 04-MERN-AUTH-FRONTEND-EXERCISE

React + axios frontend for the Exercise 3 backend: Register, Login, Dashboard, Logout.

## Before you run

1. Replace `https://YOUR-BACKEND.onrender.com` with your Render URL (no trailing slash) in:
   - `vite.config.js` (dev proxy)
   - `vercel.json` (production rewrite; keep the `/api` rule first)
2. Check `YOUR-URL/health` answers (wake Render first if it is asleep).

## Run

```bash
npm install
npm audit        # tell your trainer if it reports anything for axios
npm run dev      # http://localhost:5173  (restart after editing vite.config.js)
npm run build    # must pass before you push
```

## Deploy (Vercel)

Import the MERN-FSD repo, set **Root Directory** to `04-MERN-AUTH-FRONTEND-EXERCISE`,
framework Vite, no environment variables. Then run the production tests (6, 11, 12, 15, 21, 29, 30).

## How it works

- `api/axiosClient.js` one instance (`baseURL: "/api"`); 401 interceptor skips login, register,
  logout and the first `/me` check (no redirect loop).
- `context/AuthContext.jsx` holds `user` + `status` (`loading | authenticated | guest`), restores
  the session via `GET /api/auth/me`. The token is never stored or read in JS.
- `ProtectedRoute` / `PublicOnlyRoute` wait during `loading` (no flash of the login page).
- Auth state changes trigger the guard redirects, and navigation uses `replace` so Back
  never returns to a guarded page.

## Assumption to check

`login` response: the code reads `body.data.user` and falls back to `body.data`, so either
shape from your Exercise 2/3 backend works.
