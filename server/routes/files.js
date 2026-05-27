const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { auth } = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, (req, res) => {
  const { category, search } = req.query;
  let q = 'SELECT * FROM files WHERE owner_id = ?';
  const params = [req.user.id];
  if (category) { q += ' AND category = ?'; params.push(category); }
  if (search) { q += ' AND name LIKE ?'; params.push(`%${search}%`); }
  q += ' ORDER BY created_at DESC';
  const files = db.prepare(q).all(...params);
  
  const user = db.prepare('SELECT used_storage, storage_limit FROM users WHERE id = ?').get(req.user.id);
  res.json({ files, usage: user });
});

router.post('/', auth, (req, res) => {
  const { name, size = 1048576, category = 'document' } = req.body;
  if (!name) return res.status(400).json({ error: 'File name is required' });
  
  const id = uuidv4();
  db.prepare('INSERT INTO files (id, name, size, mime_type, category, owner_id) VALUES (?, ?, ?, ?, ?, ?)')
    .run(id, name, Number(size), 'application/octet-stream', category, req.user.id);
    
  db.prepare('UPDATE users SET used_storage = used_storage + ? WHERE id = ?').run(Number(size), req.user.id);
  
  const file = db.prepare('SELECT * FROM files WHERE id = ?').get(id);
  res.status(201).json({ file });
});

router.delete('/:id', auth, (req, res) => {
  const file = db.prepare('SELECT * FROM files WHERE id = ? AND owner_id = ?').get(req.params.id, req.user.id);
  if (!file) return res.status(404).json({ error: 'File not found' });
  
  db.prepare('DELETE FROM files WHERE id = ?').run(req.params.id);
  db.prepare('UPDATE users SET used_storage = MAX(0, used_storage - ?) WHERE id = ?').run(file.size, req.user.id);
  
  res.json({ message: 'File deleted' });
});

module.exports = router;

// Category filter check

// Usage update hook

// Usage decrement hook

// Order by created_at DESC
