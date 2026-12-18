# 03-MERN-USER-REQUEST-EXERCISE

MERN Full Stack Development – Exercise 03  
**User and Request Models – Bank Loan Requests**  
Relationships between models with Role-Based Access

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure `.env` (already provided with defaults):
   ```
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/mern_fsd_bank_requests
   NODE_ENV=development
   JWT_SECRET=<long random secret>
   JWT_EXPIRES_IN=1d
   ADMIN_NAME=Bank Admin
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=Admin@12345
   ADMIN_AGE=30
   ```

3. Create the single ADMIN account:
   ```bash
   npm run create-admin
   ```
   Then remove `ADMIN_PASSWORD` from `.env`.

4. Start the server:
   ```bash
   npm start
   ```

5. Health check: `GET http://localhost:5000/health`

## Auth Endpoints (from Exercise 2)

| Method | Route              | Access  | Description          |
|--------|--------------------|---------|----------------------|
| POST   | /api/auth/register | Public  | Register a USER      |
| POST   | /api/auth/login    | Public  | Login (sets cookie)  |
| POST   | /api/auth/logout   | Public  | Clear cookie         |
| GET    | /api/auth/me       | Logged-in | Current user       |

## Request Endpoints

| Method | Route                         | Access              | Description                    |
|--------|-------------------------------|---------------------|--------------------------------|
| POST   | /api/requests                 | USER                | Create loan request            |
| GET    | /api/requests/my              | USER                | My requests                    |
| GET    | /api/requests                 | ADMIN               | All requests (populated)       |
| GET    | /api/requests/:id             | Owner or ADMIN      | One request (populated)        |
| PATCH  | /api/requests/:id             | Owner (PENDING)     | Edit details                   |
| PATCH  | /api/requests/:id/cancel      | Owner (PENDING)     | Cancel request                 |
| PATCH  | /api/requests/:id/status      | ADMIN (PENDING)     | Approve / Reject               |

## User Endpoints (ADMIN only)

| Method | Route                      | Description                          |
|--------|----------------------------|--------------------------------------|
| GET    | /api/users                 | All users                            |
| GET    | /api/users/:id             | One user                             |
| GET    | /api/users/:id/requests    | All requests of one user             |
| DELETE | /api/users/:id             | Delete user + cascade their requests |

**Note:** There is no `DELETE /api/requests/:id`. Owners cancel instead (status → CANCELLED).

## Request Lifecycle

```
Owner creates → PENDING
                  ├── Owner edits details (loanType, amount, tenureMonths, purpose)
                  ├── Owner cancels → CANCELLED
                  ├── ADMIN approves → APPROVED (+ reviewedBy, reviewedAt)
                  └── ADMIN rejects  → REJECTED (+ remarks, reviewedBy, reviewedAt)

APPROVED / REJECTED / CANCELLED are terminal states (further changes → 409)
```

## Key Business Rules

- Owner of a request is always taken from the JWT cookie, never from the body.
- Only the four fields listed above may be edited while PENDING.
- Rejecting requires remarks.
- `user` and `reviewedBy` are populated safely (no password).
- Deleting a USER also deletes all of that user's requests (`deletedRequests` count returned).
- An ADMIN account can never be deleted.

## Folder Structure

```
03-MERN-USER-REQUEST-EXERCISE/
├── config/db.js
├── controller/
│   ├── authController.js
│   ├── userController.js
│   └── requestController.js
├── middleware/
│   ├── authMiddleware.js
│   └── errorMiddleware.js
├── model/
│   ├── userSchema.js
│   └── requestSchema.js
├── routes/
│   ├── authRoute.js
│   ├── userRoute.js
│   └── requestRoute.js
├── scripts/createAdmin.js
├── service/
│   ├── authServices.js
│   ├── userServices.js
│   └── requestServices.js
├── utils/generateToken.js
├── .env
├── .gitignore
├── index.js
├── package.json
└── README.md
```

## Testing

Use Postman. After login the `token` cookie is sent automatically.  
Run the 42 test cases listed in the problem statement and verify documents in MongoDB Compass.
