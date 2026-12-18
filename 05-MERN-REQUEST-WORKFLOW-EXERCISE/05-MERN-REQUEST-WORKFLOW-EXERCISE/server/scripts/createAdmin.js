// Creates the single ADMIN. Run from /server:  node scripts/createAdmin.js
// Reads ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_AGE from .env.
// Delete ADMIN_PASSWORD from .env afterwards.
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../model/userSchema");

(async () => {
  const { MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_AGE } = process.env;
  if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error("MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env");
    process.exit(1);
  }
  try {
    await mongoose.connect(MONGO_URI);

    const existing = await User.findOne({ role: "ADMIN" });
    if (existing) {
      console.log(`An ADMIN already exists (${existing.email}). Nothing to do.`);
      return;
    }

    await User.create({
      name: ADMIN_NAME || "Bank Admin",
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD, // hashed by the pre("save") hook
      age: Number(ADMIN_AGE) || 30,
      role: "ADMIN",
    });
    console.log(`ADMIN created: ${ADMIN_EMAIL}. Now delete ADMIN_PASSWORD from .env.`);
  } catch (err) {
    console.error("Failed to create ADMIN:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
