const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'O título da tarefa é obrigatório.'],
      trim: true,
      maxlength: [90, 'O título deve ter no máximo 90 caracteres.'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'A descrição deve ter no máximo 300 caracteres.'],
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
