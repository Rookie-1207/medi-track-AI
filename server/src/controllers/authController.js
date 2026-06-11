const { z } = require("zod");
const User = require("../models/User");
const asyncHandler = require("../middleware/asyncHandler");
const signToken = require("../utils/token");

const authSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const registerSchema = authSchema.extend({
  name: z.string().trim().min(2).max(80),
});

const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});

const register = asyncHandler(async (req, res) => {
  const payload = registerSchema.parse(req.body);
  const user = await User.create(payload);

  res.status(201).json({
    token: signToken(user),
    user: serializeUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const payload = authSchema.parse(req.body);
  const user = await User.findOne({ email: payload.email }).select("+password");

  if (!user || !(await user.comparePassword(payload.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.json({
    token: signToken(user),
    user: serializeUser(user),
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

module.exports = { register, login, me };

