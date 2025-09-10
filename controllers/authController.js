const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/sendEmail");
const { createUser, findUserByEmail, findUserByUsername, updateUserPassword } = require("../models/userModel");

//REGISTER
async function register(req, res) {
  const { username, email, password, role } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  // Check email
  const existingEmail = await findUserByEmail(email);
  if (existingEmail) {
    return res.status(400).json({ message: "Email already registered" });
  }

  // Check username
  const existingUsername = await findUserByUsername(username);
  if (existingUsername) {
    return res.status(400).json({ message: "Username already taken" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);


  const token = jwt.sign(
    { username, email, password: hashedPassword, role: role || "user" },
    process.env.JWT_SECRET,
    { expiresIn: "1d" } 
  );

  const verifyUrl = `http://localhost:${process.env.PORT}/auth/verify?token=${token}`;

  await sendEmail(
    email,
    "Verify Your Email",
    `<p>Hello ${username},</p>
     <p>Please verify your account by clicking the link below:</p>
     <a href="${verifyUrl}">${verifyUrl}</a>
     <p>Link expires in 24 hours.</p>`
  );

  res.status(200).json({
    message: "Verification email sent. Please check your inbox to complete registration.",
  });
}

// VERIFY EMAIL
async function verifyEmail(req, res) {
  const { token } = req.query;
  if (!token) return res.status(400).json({ message: "Invalid or missing token" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);


    const userId = await createUser(
      decoded.username,
      decoded.email,
      decoded.password,
      decoded.role
    );

    res.json({ message: "Email verified. Registration successful!", userId });
  } catch (err) {
    res.status(400).json({ message: "Invalid or expired token" });
  }
}

// LOGIN 
async function login(req, res) {
  const { email, password } = req.body;
  const user = await findUserByEmail(email);
  if (!user) return res.status(400).json({ message: "Invalid credentials" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ message: "Invalid credentials" });

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({ token });
}

//  FORGOT PASSWORD 
async function forgotPassword(req, res) {
  const { email } = req.body;
  const user = await findUserByEmail(email);
  if (!user) return res.status(404).json({ message: "User not found" });

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.RESET_PASSWORD_TOKEN_EXP || "15m",
  });

  const resetUrl = `http://localhost:${process.env.PORT}/auth/reset-password?token=${token}`;

  await sendEmail(
    email,
    "Reset Your Password",
    `<p>Hello ${user.username},</p>
     <p>Click <a href="${resetUrl}">here</a> to reset your password.</p>
     <p>Link expires in 15 minutes.</p>`
  );

  res.json({ message: "Password reset email sent. Please check your inbox." });
}

//  RESET PASSWORD 
async function resetPassword(req, res) {
  const { token } = req.query;
  const { newPassword } = req.body;

  if (!token) return res.status(400).json({ message: "Invalid token" });
  if (!newPassword) return res.status(400).json({ message: "Password is required" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await updateUserPassword(decoded.id, hashedPassword);

    res.json({ message: "Password reset successful. You can now login with new password." });
  } catch (err) {
    res.status(400).json({ message: "Invalid or expired token" });
  }
}

module.exports = { register, verifyEmail, login, forgotPassword, resetPassword };
