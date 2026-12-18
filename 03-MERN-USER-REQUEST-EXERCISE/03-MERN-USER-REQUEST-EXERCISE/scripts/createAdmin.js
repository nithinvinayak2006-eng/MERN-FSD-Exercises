/**
 * One-time script to create the single ADMIN account.
 * Usage: node scripts/createAdmin.js
 * After running, remove ADMIN_PASSWORD from .env
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../model/userSchema');

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
    if (existing) {
      console.log('ADMIN already exists:', existing.email);
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);

    const admin = await User.create({
      name: process.env.ADMIN_NAME || 'Bank Admin',
      email: process.env.ADMIN_EMAIL,
      password: hashedPassword,
      age: Number(process.env.ADMIN_AGE) || 30,
      role: 'ADMIN',
    });

    console.log('ADMIN created successfully:');
    console.log({
      _id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    });
    console.log('\nIMPORTANT: Remove ADMIN_PASSWORD from your .env file now.');
    process.exit(0);
  } catch (error) {
    console.error('Error creating ADMIN:', error.message);
    process.exit(1);
  }
};

createAdmin();
