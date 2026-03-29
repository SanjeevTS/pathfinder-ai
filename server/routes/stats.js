const express = require('express');
const router = express.Router();
const { getStats, recordRun } = require('../store');

// GET /api/stats
router.get('/', (_req, res) => {
  res.json(getStats());
});

// POST /api/stats/record
router.post('/record', (req, res) => {
  const { algorithm, nodesVisited, pathLength, timeMs } = req.body;
  if (!algorithm) {
    return res.status(400).json({ error: 'Algorithm is required' });
  }
  recordRun(algorithm, nodesVisited || 0, pathLength || 0, timeMs || 0);
  res.status(201).json({ success: true });
});

module.exports = router;
