const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../middleware/authMiddleware");

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildEmailRegex = (email) =>
  new RegExp(`^${escapeRegex(email.trim().toLowerCase())}$`, "i");

const signToken = (user) =>
  jwt.sign(
    {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role || "Administrator",
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role || "Administrator",
  createdAt: user.createdAt,
});

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Please enter your full name" });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: buildEmailRegex(normalizedEmail) });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists. Please sign in or reset your password.",
      });
    }

    const hash = await bcrypt.hash(password, 10);

    const user = new User({
      name: name.trim(),
      email: normalizedEmail,
      password: hash,
    });

    await user.save();

    const token = signToken(user);

    res.status(201).json({
      message: "Account created successfully",
      token,
      user: formatUser(user),
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Registration failed", error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !email.trim() || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check matching accounts newest-first so legacy duplicate emails don't shadow the latest registration
    const matchingUsers = await User.find({
      email: buildEmailRegex(normalizedEmail),
    }).sort({ _id: -1 });

    if (matchingUsers.length === 0) {
      return res.status(404).json({ message: "No account found with that email address" });
    }

    let authenticatedUser = null;
    for (const candidate of matchingUsers) {
      if (candidate.password && (await bcrypt.compare(password, candidate.password))) {
        authenticatedUser = candidate;
        break;
      }
    }

    if (!authenticatedUser) {
      return res.status(401).json({ message: "Incorrect password. Please try again or reset it." });
    }

    const token = signToken(authenticatedUser);

    res.json({
      message: "Login success",
      token,
      user: formatUser(authenticatedUser),
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error during login", error: err.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({ message: "Please enter your account email" });
    }
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = buildEmailRegex(normalizedEmail);

    const existingUsers = await User.find({ email: emailRegex }).sort({ _id: -1 });
    if (existingUsers.length === 0) {
      return res.status(404).json({ message: "No account found with that email address" });
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await User.updateMany({ email: emailRegex }, { $set: { password: hash, email: normalizedEmail } });

    res.json({ message: "Password updated successfully. You can now sign in." });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({ message: "Failed to reset password", error: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Failed to load user profile" });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ _id: -1 });
    const seen = new Set();
    const uniqueUsers = [];

    for (const u of users) {
      const key = (u.email || "").trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      uniqueUsers.push(formatUser(u));
    }

    res.json(uniqueUsers);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
};
