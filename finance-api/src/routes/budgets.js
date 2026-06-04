import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// GET /api/budgets
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM budgets ORDER BY category');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/budgets  — crea o actualiza (upsert)
router.post('/', async (req, res) => {
  const { category, limit } = req.body;

  if (!category || limit === undefined) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }

  try {
    await pool.execute(
      'INSERT INTO budgets (category, `limit`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `limit` = ?',
      [category, limit, limit]
    );
    res.status(201).json({ category, limit });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/budgets/:category
router.delete('/:category', async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM budgets WHERE category = ?',
      [req.params.category]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'No encontrado' });
    res.json({ message: 'Eliminado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;