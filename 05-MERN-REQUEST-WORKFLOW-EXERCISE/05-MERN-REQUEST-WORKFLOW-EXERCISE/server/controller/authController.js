const asyncHandler = require("../utils/asyncHandler");
const authServices = require("../service/authServices");
const { generateToken, cookieOptions } = require("../utils/generateToken");

const register = asyncHandler(async (req, res) => {
  const user = await authServices.register(req.body);
  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: authServices.publicUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const user = await authServices.login(req.body);
  res.cookie("token", generateToken(user._id), cookieOptions());
  res.status(200).json({
    success: true,
    message: "Login successful",
    data: authServices.publicUser(user),
  });
});

const logout = asyncHandler(async (req, res) => {
  const { maxAge, ...opts } = cookieOptions(); // clearCookie needs matching options
  res.clearCookie("token", opts);
  res.status(200).json({ success: true, message: "Logged out successfully" });
});

const me = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Profile fetched successfully",
    data: authServices.publicUser(req.user),
  });
});

module.exports = { register, login, logout, me };
