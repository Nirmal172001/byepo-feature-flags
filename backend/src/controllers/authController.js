const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
require("dotenv").config();

const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "24h" });
};

// Super Admin Login
const superAdminLogin = async (req, res) => {
  const { email, password } = req.body;

  if (
    email !== process.env.SUPER_ADMIN_EMAIL ||
    password !== process.env.SUPER_ADMIN_PASSWORD
  ) {
    return res.status(401).json({ error: "Invalid super admin credentials." });
  }

  const token = generateToken({ role: "super_admin" });
  res.json({ token, role: "super_admin" });
};

// Org Admin Signup
const adminSignup = async (req, res) => {
  const { name, email, password, org_id } = req.body;

  try {
    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: "Email already registered." });
    }

    const org = await pool.query(
      "SELECT id FROM organisations WHERE id = $1",
      [org_id]
    );
    if (org.rows.length === 0) {
      return res.status(400).json({ error: "Organisation not found." });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      "INSERT INTO users (name, email, password_hash, role, org_id) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role, org_id",
      [name, email, password_hash, "org_admin", org_id]
    );

    const token = generateToken({
      id: result.rows[0].id,
      role: "org_admin",
      org_id: result.rows[0].org_id,
    });

    res.status(201).json({ token, user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Signup failed.", details: err.message });
  }
};

// Org Admin Login
const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1 AND role = $2",
      [email, "org_admin"]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const token = generateToken({
      id: user.id,
      role: user.role,
      org_id: user.org_id,
    });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, org_id: user.org_id } });
  } catch (err) {
    res.status(500).json({ error: "Login failed.", details: err.message });
  }
};

// End User Signup
const userSignup = async (req, res) => {
  const { name, email, password, org_id } = req.body;

  try {
    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: "Email already registered." });
    }

    const org = await pool.query(
      "SELECT id FROM organisations WHERE id = $1",
      [org_id]
    );
    if (org.rows.length === 0) {
      return res.status(400).json({ error: "Organisation not found." });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      "INSERT INTO users (name, email, password_hash, role, org_id) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role, org_id",
      [name, email, password_hash, "end_user", org_id]
    );

    const token = generateToken({
      id: result.rows[0].id,
      role: "end_user",
      org_id: result.rows[0].org_id,
    });

    res.status(201).json({ token, user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Signup failed.", details: err.message });
  }
};

// End User Login
const userLogin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1 AND role = $2",
      [email, "end_user"]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const token = generateToken({
      id: user.id,
      role: user.role,
      org_id: user.org_id,
    });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, org_id: user.org_id } });
  } catch (err) {
    res.status(500).json({ error: "Login failed.", details: err.message });
  }
};

module.exports = { superAdminLogin, adminSignup, adminLogin, userSignup, userLogin };