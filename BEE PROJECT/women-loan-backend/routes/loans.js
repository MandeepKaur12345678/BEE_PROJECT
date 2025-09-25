const express = require('express');
const db = require('../config/database');

const router = express.Router();

// Get all loans (for admin)
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT loans.*, users.name, users.email, users.phone 
       FROM loans 
       JOIN users ON loans.user_id = users.id 
       ORDER BY loans.application_date DESC`
    );

    res.json({
      success: true,
      loans: result.rows
    });
  } catch (error) {
    console.error('Get loans error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;