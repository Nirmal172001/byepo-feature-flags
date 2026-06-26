const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const orgRoutes = require("./routes/orgRoutes");
const flagRoutes = require("./routes/flagRoutes");

require("./config/db");

const app = express();

app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174", "http://localhost:5175"],
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "authorization"],
}));
app.use(express.json());

// Routes
app.use("/auth", authRoutes);
app.use("/orgs", orgRoutes);
app.use("/flags", flagRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({ message: "Byepo Feature Flag API is running!" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found." });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong." });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});