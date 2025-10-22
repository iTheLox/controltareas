const express = require('express');
const router = express.Router();
const db = require('../db');

// Obtener todas las tareas
router.get('/', (req, res) => {
  db.query('SELECT * FROM tasks ORDER BY id DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// Agregar una tarea
router.post('/', (req, res) => {
  const { title, completed } = req.body;
  db.query('INSERT INTO tasks (title, completed) VALUES (?, ?)', [title, completed], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ id: result.insertId, title, completed });
  });
});

// Actualizar tarea
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { title, completed } = req.body;
  db.query('UPDATE tasks SET title=?, completed=? WHERE id=?', [title, completed, id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ id, title, completed });
  });
});

// Eliminar tarea
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM tasks WHERE id=?', [id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Tarea eliminada' });
  });
});

module.exports = router;
