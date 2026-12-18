const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      validate: {
        validator: function (value) {
          return value && value.trim().length > 0;
        },
        message: 'Name cannot be empty',
      },
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false, // never include password in query results by default
      validate: {
        validator: function (value) {
          // Only validate plain password (before hashing). Hashed passwords start with $2
          if (value && value.startsWith('$2')) {
            return true;
          }
          // Min 8 chars, at least one uppercase, one lowercase, one special character
          const passwordRegex =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
          return passwordRegex.test(value);
        },
        message:
          'Password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, and one special character',
      },
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [18, 'Age must be 18 or above'],
    },
    role: {
      type: String,
      enum: {
        values: ['USER', 'ADMIN'],
        message: 'Role must be either USER or ADMIN',
      },
      default: 'USER',
    },
  },
  {
    timestamps: true,
  }
);

// Ensure unique index on email
userSchema.index({ email: 1 }, { unique: true });

const User = mongoose.model('User', userSchema);

module.exports = User;
