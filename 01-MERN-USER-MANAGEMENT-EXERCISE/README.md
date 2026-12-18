# 01-MERN-USER-MANAGEMENT-EXERCISE

MERN Full Stack Development – Exercise 01  
**User Management CRUD** with Express, Mongoose and MongoDB

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables in `.env`:
   ```
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/mern_user_management
   ```
   (Or use your MongoDB Atlas connection string.)

3. Start the server:
   ```bash
   npm start
   ```

4. Verify health check:
   ```
   GET http://localhost:5000/health
   ```

## API Endpoints

| Operation     | Method | Route            | Success |
|---------------|--------|------------------|---------|
| Health check  | GET    | /health          | 200     |
| Create user   | POST   | /api/users       | 201     |
| Get all users | GET    | /api/users       | 200     |
| Get one user  | GET    | /api/users/:id   | 200     |
| Update user   | PATCH  | /api/users/:id   | 200     |
| Delete user   | DELETE | /api/users/:id   | 200     |

## Folder Structure

```
01-MERN-USER-MANAGEMENT-EXERCISE/
├── config/
│   └── db.js
├── controller/
│   └── userController.js
├── middleware/
│   └── errorMiddleware.js
├── model/
│   └── userSchema.js
├── routes/
│   └── userRoute.js
├── service/
│   └── userServices.js
├── .env
├── .gitignore
├── index.js
├── package.json
└── README.md
```

## Notes

- Passwords are validated (min 8 chars, upper, lower, special) **before** hashing and are never returned in API responses.
- Email is unique, lowercased, and validated with regex.
- Age must be ≥ 18.
- Role defaults to `USER`; allowed values: `USER`, `ADMIN`.
- Duplicate email returns **409**.
- All errors follow the consistent JSON format defined in the problem statement.

## Testing

Use Postman to run the 26 test cases listed in the problem statement.  
Verify stored documents (including bcrypt hashes) in MongoDB Compass.
