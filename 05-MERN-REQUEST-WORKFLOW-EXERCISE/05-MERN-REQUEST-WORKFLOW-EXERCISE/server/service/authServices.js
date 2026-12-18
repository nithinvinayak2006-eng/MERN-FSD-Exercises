const User = require("../model/userSchema");
const ApiError = require("../utils/ApiError");
const { toValidationError } = require("../utils/validation");

const register = async ({ name, email, password, age } = {}) => {
  // role is never taken from the body: public registration always creates a USER
  const user = new User({ name, email, password, age, role: "USER" });
  try {
    await user.validate();
  } catch (err) {
    throw toValidationError(err);
  }
  if (await User.findOne({ email: user.email })) {
    throw new ApiError(409, "Email already exists");
  }
  await user.save();
  return user;
};

const login = async ({ email, password } = {}) => {
  if (!email || !password || typeof email !== "string" || typeof password !== "string") {
    throw new ApiError(400, "Email and password are required");
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user) throw new ApiError(404, "User not found with this email");
  if (!(await user.comparePassword(password))) throw new ApiError(401, "Incorrect password");
  return user;
};

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  age: user.age,
  role: user.role,
});

module.exports = { register, login, publicUser };
