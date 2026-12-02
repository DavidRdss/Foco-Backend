const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');

const router = express.Router();

// GET /api/tasks — lista todas as tarefas, da mais recente para a mais antiga.
router.get('/', async (req, res, next) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    return res.status(200).json(tasks);
  } catch (error) {
    return next(error);
  }
});

// POST /api/tasks — cadastra uma nova tarefa.
router.post('/', async (req, res, next) => {
  try {
    const { title, description = '', priority = 'medium' } = req.body;

    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ message: 'Informe um título para a tarefa.' });
    }

    const task = await Task.create({ title, description, priority });
    return res.status(201).json(task);
  } catch (error) {
    return next(error);
  }
});

// PUT /api/tasks/:id — atualiza os campos enviados.
router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'O identificador informado é inválido.' });
    }

    const allowedFields = ['title', 'description', 'priority', 'completed'];
    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Envie pelo menos um campo para atualizar.' });
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'title') &&
        (typeof updates.title !== 'string' || !updates.title.trim())) {
      return res.status(400).json({ message: 'O título não pode ficar vazio.' });
    }

    if (typeof updates.title === 'string') updates.title = updates.title.trim();
    if (typeof updates.description === 'string') updates.description = updates.description.trim();

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      return res.status(404).json({ message: 'Tarefa não encontrada.' });
    }

    return res.status(200).json(task);
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/tasks/:id — remove uma tarefa.
router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'O identificador informado é inválido.' });
    }

    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Tarefa não encontrada.' });
    }

    return res.status(200).json({ message: 'Tarefa excluída com sucesso.', id: task._id });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
