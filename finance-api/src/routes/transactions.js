import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import pool from '../db.js';

const router = Router();

// GET /api/transactions/months  ← DEBE IR ANTES DE /:id
router.get('/months', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT DISTINCT month_year FROM transactions ORDER BY month_year DESC'
    );
    res.json(rows.map(r => r.month_year));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/transactions?month=2026-05
router.get('/', async (req, res) => {
  try {
    const { month } = req.query;
    let rows;
    if (month) {
      [rows] = await pool.execute(
        'SELECT * FROM transactions WHERE month_year = ? ORDER BY date DESC, created_at DESC',
        [month]
      );
    } else {
      [rows] = await pool.execute(
        'SELECT * FROM transactions ORDER BY date DESC, created_at DESC'
      );
    }
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/transactions/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM transactions WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'No encontrado' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/transactions
router.post('/', async (req, res) => {
  const { description, amount, category, date, month_year } = req.body;
  if (!description || !amount || !category || !date) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }
  try {
    const id = uuid();
    const my = month_year || date.slice(0, 7);
    await pool.execute(
      'INSERT INTO transactions (id, description, amount, category, date, month_year) VALUES (?, ?, ?, ?, ?, ?)',
      [id, description, amount, category, date, my]
    );
    res.status(201).json({ id, description, amount, category, date, month_year: my });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/transactions/:id
router.put('/:id', async (req, res) => {
  const { description, amount, category, date, month_year } = req.body;
  try {
    const my = month_year || date.slice(0, 7);
    const [result] = await pool.execute(
      'UPDATE transactions SET description=?, amount=?, category=?, date=?, month_year=? WHERE id=?',
      [description, amount, category, date, my, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'No encontrado' });
    res.json({ id: req.params.id, description, amount, category, date, month_year: my });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM transactions WHERE id = ?',
      [req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'No encontrado' });
    res.json({ message: 'Eliminado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;