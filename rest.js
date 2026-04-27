const express = require('express');
const router = express.Router();
const store = require('./store');

// GET /items — получить все
router.get('/items', (req, res) => {
    res.json(store.getAll());
});

// GET /items/:id — получить одного
router.get('/items/:id', (req, res) => {
    const item = store.getById(req.params.id);
    item ? res.json(item) : res.status(404).send('Не найдено');
});

// POST /items — добавить
router.post('/items', (req, res) => {
    const items = store.getAll();
    const newItem = {
        id: Date.now(), // Генерируем ID
        name: req.body.name,
        description: req.body.description
    };
    items.push(newItem);
    store.saveAll(items);
    res.status(201).json(newItem);
});

// PUT /items/:id — обновить
router.put('/items/:id', (req, res) => {
    let items = store.getAll();
    const index = items.findIndex(i => i.id === parseInt(req.params.id));
    if (index !== -1) {
        items[index] = { ...items[index], ...req.body };
        store.saveAll(items);
        res.json(items[index]);
    } else {
        res.status(404).send('Не найдено');
    }
});

// DELETE /items/:id — удалить
router.delete('/items/:id', (req, res) => {
    let items = store.getAll();
    const filtered = items.filter(i => i.id !== parseInt(req.params.id));
    store.saveAll(filtered);
    res.status(204).send();
});

module.exports = router;