const pool = require("../config/db");

// Get All Flags for Org Admin
const getFlags = async (req, res) => {
  const org_id = req.user.org_id;

  try {
    const result = await pool.query(
      "SELECT * FROM feature_flags WHERE org_id = $1 ORDER BY created_at DESC",
      [org_id]
    );
    res.json({ flags: result.rows });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch flags.", details: err.message });
  }
};

// Create Flag
const createFlag = async (req, res) => {
  const { flag_key, is_enabled } = req.body;
  const org_id = req.user.org_id;

  if (!flag_key) {
    return res.status(400).json({ error: "flag_key is required." });
  }

  try {
    const existing = await pool.query(
      "SELECT id FROM feature_flags WHERE flag_key = $1 AND org_id = $2",
      [flag_key, org_id]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: "Flag already exists for this organisation." });
    }

    const result = await pool.query(
      "INSERT INTO feature_flags (flag_key, is_enabled, org_id) VALUES ($1, $2, $3) RETURNING *",
      [flag_key, is_enabled ?? false, org_id]
    );

    res.status(201).json({ flag: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Failed to create flag.", details: err.message });
  }
};

// Update Flag (enable/disable)
const updateFlag = async (req, res) => {
  const { id } = req.params;
  const { is_enabled } = req.body;
  const org_id = req.user.org_id;

  try {
    const existing = await pool.query(
      "SELECT id FROM feature_flags WHERE id = $1 AND org_id = $2",
      [id, org_id]
    );
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: "Flag not found." });
    }

    const result = await pool.query(
      "UPDATE feature_flags SET is_enabled = $1 WHERE id = $2 AND org_id = $3 RETURNING *",
      [is_enabled, id, org_id]
    );

    res.json({ flag: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Failed to update flag.", details: err.message });
  }
};

// Delete Flag
const deleteFlag = async (req, res) => {
  const { id } = req.params;
  const org_id = req.user.org_id;

  try {
    const existing = await pool.query(
      "SELECT id FROM feature_flags WHERE id = $1 AND org_id = $2",
      [id, org_id]
    );
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: "Flag not found." });
    }

    await pool.query(
      "DELETE FROM feature_flags WHERE id = $1 AND org_id = $2",
      [id, org_id]
    );

    res.json({ message: "Flag deleted successfully." });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete flag.", details: err.message });
  }
};

// Check Flag (End User)
const checkFlag = async (req, res) => {
  const { flag_key } = req.body;
  const org_id = req.user.org_id;

  if (!flag_key) {
    return res.status(400).json({ error: "flag_key is required." });
  }

  try {
    const result = await pool.query(
      "SELECT is_enabled FROM feature_flags WHERE flag_key = $1 AND org_id = $2",
      [flag_key, org_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Flag not found for your organisation." });
    }

    res.json({
      flag_key,
      is_enabled: result.rows[0].is_enabled,
      message: result.rows[0].is_enabled
        ? `Feature "${flag_key}" is ENABLED for your organisation.`
        : `Feature "${flag_key}" is DISABLED for your organisation.`,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to check flag.", details: err.message });
  }
};

module.exports = { getFlags, createFlag, updateFlag, deleteFlag, checkFlag };