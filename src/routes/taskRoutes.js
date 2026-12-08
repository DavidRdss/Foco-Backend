const express = require('express');
const mongoose = require('mongoose');
const { parse } = require('csv-parse/sync');
const Task = require('../models/Task');
const upload = require('../middleware/upload');

const router = express.Router();
const CSV_COLUMNS = ['title', 'description', 'priority', 'completed'];
const MAX_CSV_ROWS = 1000;

function escapeRegex(value) {
  return value.replace(/[.*+?^$()|[\]\\{}-]/g, '\\$&');
}

function isObjectBody(body) {
  return body !== null && typeof body === 'object' && !Array.isArray(body);
}

function parseCompleted(value, rowNumber) {
  const normalized = String(value ?? '').trim().toLowerCase();

  if (normalized === '') return false;
  if (['true', '1', 'sim', 'yes'].includes(normalized)) return true;
  if (['false', '0', 'não', 'nao', 'no'].includes(normalized)) return false;

  throw new Error('Valor inválido para completed na linha ' + rowNumber + '. Use true/false, 1/0 ou sim/não.');
}

// GET /api/tasks — lista tarefas e permite filtrar por título, descrição e conclusão.
router.get('/', async (req, res, next) => {
  try {
    const filters = {};

    for (const field of ['title', 'description']) {
      const value = req.query[field];

      if (value !== undefined) {
        if (typeof value !== 'string') {
          return res.status(400).json({ message: 'O filtro ' + field + ' deve ser um texto.' });
        }

        const term = value.trim();
        const maxLength = field === 'title' ? 90 : 300;

        if (term.length > maxLength) {
          return res.status(400).json({ message: 'O filtro ' + field + ' excede o limite de caracteres.' });
        }

        if (term) {
          filters[field] = { $regex: escapeRegex(term), $options: 'i' };
        }
      }
    }

    if (req.query.completed !== undefined) {
      if (!['true', 'false'].includes(req.query.completed)) {
        return res.status(400).json({ message: 'O filtro completed deve ser true ou false.' });
      }

      filters.completed = req.query.completed === 'true';
    }

    const tasks = await Task.find(filters).sort({ createdAt: -1 });
    return res.status(200).json(tasks);
  } catch (error) {
    return next(error);
  }
});

// POST /api/tasks — cadastra uma nova tarefa.
router.post('/', async (req, res, next) => {
  try {
    if (!isObjectBody(req.body)) {
      return res.status(400).json({ message: 'Envie os dados da tarefa em formato JSON.' });
    }

    const { title, description = '', priority = 'medium' } = req.body;

    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ message: 'Informe um título para a tarefa.' });
    }

    if (typeof description !== 'string') {
      return res.status(400).json({ message: 'A descrição deve ser um texto.' });
    }

    const task = await Task.create({ title, description, priority });
    return res.status(201).json(task);
  } catch (error) {
    return next(error);
  }
});

// POST /api/tasks/import — importa tarefas de um arquivo CSV.
router.post('/import', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Envie um arquivo CSV no campo "file".' });
    }

    let rows;

    try {
      rows = parse(req.file.buffer, {
        columns(headers) {
          const normalizedHeaders = headers.map((header) => header.trim().toLowerCase());

          if (new Set(normalizedHeaders).size !== normalizedHeaders.length) {
            throw new Error('O CSV possui nomes de colunas duplicados.');
          }

          const unknownHeaders = normalizedHeaders.filter((header) => !CSV_COLUMNS.includes(header));
          if (unknownHeaders.length > 0) {
            throw new Error('Coluna(s) não reconhecida(s): ' + unknownHeaders.join(', ') + '.');
          }

          if (!normalizedHeaders.includes('title')) {
            throw new Error('O CSV precisa possuir a coluna obrigatória "title".');
          }

          return normalizedHeaders;
        },
        skip_empty_lines: true,
        trim: true,
        bom: true,
      });
    } catch (error) {
      return res.status(400).json({ message: 'CSV inválido: ' + error.message });
    }

    if (rows.length === 0) {
      return res.status(400).json({ message: 'O arquivo CSV não possui tarefas para importar.' });
    }

    if (rows.length > MAX_CSV_ROWS) {
      return res.status(413).json({ message: 'O limite é de ' + MAX_CSV_ROWS + ' tarefas por arquivo CSV.' });
    }

    const tasksToInsert = [];

    try {
      rows.forEach((row, index) => {
        const rowNumber = index + 2;
        const title = typeof row.title === 'string' ? row.title.trim() : '';
        const description = typeof row.description === 'string' ? row.description.trim() : '';
        const priority = (row.priority || 'medium').trim().toLowerCase();

        if (!title) {
          throw new Error('O título é obrigatório na linha ' + rowNumber + '.');
        }

        if (title.length > 90) {
          throw new Error('O título ultrapassa 90 caracteres na linha ' + rowNumber + '.');
        }

        if (description.length > 300) {
          throw new Error('A descrição ultrapassa 300 caracteres na linha ' + rowNumber + '.');
        }

        if (!['low', 'medium', 'high'].includes(priority)) {
          throw new Error('Prioridade inválida na linha ' + rowNumber + '. Use low, medium ou high.');
        }

        tasksToInsert.push({
          title,
          description,
          priority,
          completed: parseCompleted(row.completed, rowNumber),
        });
      });
    } catch (error) {
      return res.status(400).json({ message: 'Não foi possível importar o CSV: ' + error.message });
    }

    const importedTasks = await Task.insertMany(tasksToInsert);

    return res.status(201).json({
      message: 'Importação concluída com sucesso.',
      imported: importedTasks.length,
      tasks: importedTasks,
    });
  } catch (error) {
    return next(error);
  }
});

// PATCH /api/tasks/:id/complete — marca uma tarefa como concluída.
router.patch('/:id/complete', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'O identificador informado é inválido.' });
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { completed: true },
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ message: 'Tarefa não encontrada.' });
    }

    return res.status(200).json(task);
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

    if (!isObjectBody(req.body)) {
      return res.status(400).json({ message: 'Envie os campos que deseja atualizar em formato JSON.' });
    }

    const allowedFields = ['title', 'description', 'priority', 'completed'];
    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Envie pelo menos um campo válido para atualizar.' });
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'title') &&
        (typeof updates.title !== 'string' || !updates.title.trim())) {
      return res.status(400).json({ message: 'O título não pode ficar vazio.' });
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'description') &&
        typeof updates.description !== 'string') {
      return res.status(400).json({ message: 'A descrição deve ser um texto.' });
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

    return res.status(200).json({
      message: 'Tarefa excluída com sucesso.',
      id: task._id,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
