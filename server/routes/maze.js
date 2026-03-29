const express = require('express');
const router = express.Router();
const { saveMaze, getMaze, listMazes } = require('../store');

// POST /api/maze/save
router.post('/save', (req, res) => {
  const { name, grid } = req.body;
  if (!name || !grid) {
    return res.status(400).json({ error: 'Name and grid are required' });
  }
  const maze = saveMaze(name, grid);
  res.status(201).json(maze);
});

// GET /api/maze/list
router.get('/list', (_req, res) => {
  res.json(listMazes());
});

// GET /api/maze/:id
router.get('/:id', (req, res) => {
  const maze = getMaze(req.params.id);
  if (!maze) {
    return res.status(404).json({ error: 'Maze not found' });
  }
  res.json(maze);
});

module.exports = router;
