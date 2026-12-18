# Exercise 05: Loan Request Workflow (MERN, full stack)

Draft, Submit, Approve, Reject, Cancel and Discard (soft delete).
MongoDB Atlas + Express on Render + React on Vercel.

```
05-MERN-REQUEST-WORKFLOW-EXERCISE/
  server/   Express API  (config, controller, middleware, model, routes, scripts, service, utils)
  client/   React app    (Vite, axios 1.22.0, react-router 7.18.4+)
```

Put this folder inside your `MERN-FSD` repository, next to the other exercise folders.

## Steps you still do yourself (they need your accounts)

### 1. Install
```bash
cd server && npm install && npm audit
cd ../client && npm install && npm audit
```
`axios` is pinned to exactly `1.22.0` and must stay on the default adapter (never set `adapter: "fetch"`).

### 2. Atlas
Create a free cluster, a database user, Network Access `0.0.0.0/0`, copy the connection string.

### 3. Server environment
```bash
cd server
cp .env.example .env        # then edit MONGO_URI and JWT_SECRET
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"   # paste into JWT_SECRET
```
URL-encode special characters in the Atlas password. The database name is `mern_fsd_request_workflow`.

### 4. Run locally
```bash
cd server && node scripts/createAdmin.js     # creates the single ADMIN, then delete ADMIN_PASSWORD from .env
cd server && npm start                        # GET http://localhost:5000/health
cd client && npm run dev                      # http://localhost:5173 (Vite proxies /api to :5000)
```
Register a USER in the app, then work through Section 8 of the problem statement
(30 API tests in Postman, 28 browser tests).

### 5. GitHub
From inside `MERN-FSD` (do not run `git init`):
```bash
git add .
git commit -m "feat: loan request workflow, server and client"
git push
```
Confirm `.env` and `node_modules` are not in the repository.

### 6. Render (server)
| Setting | Value |
|---|---|
| Root Directory | `05-MERN-REQUEST-WORKFLOW-EXERCISE/server` |
| Build / Start | `npm install` / `npm start` |
| Env vars | `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=1d`, `NODE_ENV=production` (no ADMIN_ values) |

Check `https://<service>.onrender.com/health`.

### 7. Vercel (client)
1. Edit `client/vercel.json`: replace `YOUR-BACKEND.onrender.com` with your Render host (no trailing slash). Commit and push.
2. Import the repo, Root Directory `05-MERN-REQUEST-WORKFLOW-EXERCISE/client`, Framework Vite, Build `npm run build`, Output `dist`, no env vars.
3. Keep the `/api/:path*` rewrite ABOVE the `/(.*)` rule.

## What is implemented

| Area | Where |
|---|---|
| Request model (DRAFT default, submittedAt, reviewedBy, remarks, reviewedAt, isDeleted, deletedAt) | `server/model/requestSchema.js` |
| Order of checks 401, 403, 400 id, 404, 404 draft for ADMIN, 403 owner, 409 state, 400 body | `server/service/requestServices.js` |
| Soft delete: single `notDeleted` filter, discard is an update | `requestServices.js` |
| `/my` before `/:id`, role guards | `server/routes/requestRoute.js` |
| Exact status codes and messages (Section 5.5) | services + `errorMiddleware.js` |
| Cookie `token`: httpOnly, sameSite strict, secure in production, 1 day | `utils/generateToken.js` |
| Admin script | `server/scripts/createAdmin.js` |
| Axios instance, 401 handler, error parsing | `client/src/api/axiosClient.js` |
| Role-based list, filter, form, detail, inline confirms, re-fetch after every action, 409 handling | `client/src/pages/*` |
| Client validation mirroring the server | `client/src/utils/validators.js` |

## Notes
- No code was copied from Exercises 3 and 4. Exercise 2 (auth routes, `/me`) was not supplied, so register, login, logout and `/api/auth/me` were written to the contract in Section 5.5.
- Never commit `.env`, passwords or the JWT secret. Submit screenshots as listed in Section 13.
