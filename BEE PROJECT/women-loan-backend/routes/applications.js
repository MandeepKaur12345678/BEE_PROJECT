const express = require('express');
const db = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// Apply for loan
router.post('/apply', auth, async (req, res) => {
  try {
    const { loan_amount, interest_rate, tenure_months, purpose } = req.body;
    const user_id = req.user.id;

    if (!loan_amount || !tenure_months) {
      return res.status(400).json({ error: 'Loan amount and tenure are required' });
    }

    const result = await db.query(
      `INSERT INTO loans (user_id, loan_amount, interest_rate, tenure_months, purpose) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [user_id, loan_amount, interest_rate || 12, tenure_months, purpose || 'Business loan']
    );

    res.status(201).json({
      success: true,
      message: 'Loan application submitted successfully',
      application: result.rows[0]
    });
  } catch (error) {
    console.error('Loan application error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's loan applications
router.get('/my-applications', auth, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM loans 
       WHERE user_id = $1 
       ORDER BY application_date DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      applications: result.rows
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;