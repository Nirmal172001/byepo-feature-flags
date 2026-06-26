const pool = require("../config/db")


const createOrg = async (req, res) => {
    const { name } = req.body;

    if(!name){
        return res.status(400).json({ error: "Organisation name is required. "})
    }
    try {
        const existing = await pool.query(
            "SELECT id from organisations WHERE name = $1",
            [name]
        );
        if(existing.rows.length > 0){
            return res.status(400).json({ error: "Organisation already exists. "})
        }
        const result = await pool.query(
            "INSERT INTO organisations (name) VALUES ($1) RETURNING *",
            [name]
        );

        res.status(201).json({ organisation: result.rows[0] });
    } catch(err){
        res.status(500).json({ error: "Failed to create organisation.", details: err.message })
    }
};

const getAllOrgs = async (req, res) => {
    try{
        const result = await pool.query(
            "SELECT * FROM organisations ORDER BY created_at DESC"
        );
        res.json({ organisations: result.rows });
    } catch(err){
        res.status(500).json({ error: "Failed to fetch organisations. ", details: err.message})
    }
};

module.exports = { createOrg, getAllOrgs }